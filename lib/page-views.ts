const endpoint = "https://busuanzi.ibruce.info/busuanzi";
let requestSequence = 0;

declare global {
  interface Window {
    [name: `BusuanziCallback_${string}`]:
      ((payload: unknown) => void) | undefined;
  }
}

export function isLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "::" ||
    host === "::1" ||
    (host.includes(":") && /^(?:fc|fd|fe[89ab])/.test(host))
  )
    return true;

  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    const [a, b] = host.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 169 && b === 254)
    );
  }
  return false;
}

function readCount(payload: unknown): number | null {
  if (typeof payload !== "object" || payload === null) return null;
  const value = (payload as { page_pv?: unknown }).page_pv;
  const count =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return typeof count === "number" && Number.isSafeInteger(count) && count >= 0
    ? count
    : null;
}

export function requestArticleViews(
  onResult: (count: number | null) => void,
): () => void {
  const target = window;
  const callbackName: `BusuanziCallback_${string}` = `BusuanziCallback_${Date.now()}_${++requestSequence}`;
  const script = document.createElement("script");
  let finished = false;

  function finish(
    count: number | null,
    { notify = true, mayArriveLate = false } = {},
  ) {
    if (finished) return;
    finished = true;
    window.clearTimeout(timeout);
    script.onload = null;
    script.onerror = null;
    script.remove();

    if (mayArriveLate) {
      // A removed JSONP script may still complete after a route change.
      target[callbackName] = () => {};
      window.setTimeout(() => {
        delete target[callbackName];
      }, 60_000);
    } else {
      delete target[callbackName];
    }
    if (notify) onResult(count);
  }

  target[callbackName] = (payload) => finish(readCount(payload));
  script.async = true;
  script.src = `${endpoint}?jsonpCallback=${callbackName}`;
  // Match the official client so the service can distinguish article paths.
  // This policy applies only to this request, not to other site resources.
  script.referrerPolicy = "no-referrer-when-downgrade";
  script.onerror = () => finish(null);
  script.onload = () => finish(null); // A response without its callback is invalid.
  const timeout = window.setTimeout(
    () => finish(null, { mayArriveLate: true }),
    8_000,
  );
  try {
    document.head.appendChild(script);
  } catch {
    finish(null);
  }
  return () => finish(null, { notify: false, mayArriveLate: true });
}
