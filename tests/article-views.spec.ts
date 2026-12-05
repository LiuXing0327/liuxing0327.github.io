import { expect, test, type Page, type Route } from "@playwright/test";
import { isLocalHostname } from "../lib/page-views";

const publicOrigin = "http://blog.example.test";
const counterPattern = "https://busuanzi.ibruce.info/busuanzi?*";

test.beforeEach(async ({ page, baseURL }) => {
  // Serve the real export under a test hostname; never send test counts upstream.
  await page.route(`${publicOrigin}/**`, async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: new URL(`${url.pathname}${url.search}`, baseURL).href,
    });
    await route.fulfill({ response });
  });
  await page.route(counterPattern, (route) => route.abort());
});

async function firstArticleUrl(page: Page) {
  await page.goto(`${publicOrigin}/`);
  const link = page.locator(".post-title-link").first();
  await expect(link).toBeVisible();
  const path = await link.getAttribute("href");
  if (!path) throw new Error("The exported site needs a published article");
  return new URL(path, publicOrigin).href;
}

function callbackFor(route: Route) {
  const name = new URL(route.request().url()).searchParams.get("jsonpCallback");
  if (!name || !/^[A-Za-z_$][\w$]*$/.test(name)) {
    throw new Error("Invalid JSONP callback name");
  }
  return name;
}

async function replyWithCount(route: Route, count: unknown) {
  await route.fulfill({
    contentType: "application/javascript",
    body: `${callbackFor(route)}(${JSON.stringify({ page_pv: count })});`,
  });
}

test("local and private hosts are excluded from statistics", () => {
  for (const host of [
    "localhost",
    "blog.localhost",
    "desktop.local",
    "127.0.0.1",
    "10.0.0.8",
    "192.168.1.4",
    "172.16.0.2",
    "169.254.1.2",
    "[::1]",
    "[fd00::1]",
  ]) {
    expect(isLocalHostname(host)).toBe(true);
  }
  for (const host of [
    "liuxing0327.github.io",
    "blog.example.test",
    "example.com",
    "172.32.0.1",
  ]) {
    expect(isLocalHostname(host)).toBe(false);
  }
});

test("local previews show a placeholder without making a counter request", async ({
  page,
  baseURL,
}) => {
  let calls = 0;
  await page.route(counterPattern, async (route) => {
    calls++;
    await route.abort();
  });
  const article = new URL(await firstArticleUrl(page));
  await page.goto(new URL(article.pathname, baseURL).href);
  const counter = page.locator(".article-views");
  await expect(counter).toHaveAttribute("data-views-state", "local");
  await expect(counter).toContainText("— 次浏览");
  await expect(page.locator("#article-body")).toBeVisible();
  expect(calls).toBe(0);
});

test("article views support zero, formatting and an article-specific referrer", async ({
  page,
}) => {
  let count = 0;
  const referrers: (string | undefined)[] = [];
  await page.route(counterPattern, async (route) => {
    referrers.push(route.request().headers().referer);
    await replyWithCount(route, count);
  });
  const article = await firstArticleUrl(page);
  for (const value of [0, 1234]) {
    count = value;
    await page.goto(article);
    const counter = page.locator(".article-views");
    await expect(counter).toHaveAttribute("data-views-state", "ready");
    await expect(counter).toContainText(
      `${value.toLocaleString("zh-CN")} 次浏览`,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  expect(referrers).toEqual([article, article]);
});

test("only article visits count and stale callbacks cannot overwrite a new visit", async ({
  page,
}) => {
  let calls = 0;
  let oldCallback = "";
  let heldRoute: Route | undefined;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(counterPattern, async (route) => {
    calls++;
    if (calls === 1) {
      oldCallback = callbackFor(route);
      heldRoute = route;
      return;
    }
    await replyWithCount(route, 27);
  });
  const article = await firstArticleUrl(page);
  await page.goto(`${publicOrigin}/projects/`);
  await page.goto(`${publicOrigin}/about/`);
  expect(calls).toBe(0);
  await page.goto(article);
  await expect.poll(() => calls).toBe(1);
  await page.getByRole("link", { name: /返回文章/ }).click();
  await expect(page.locator(".article-views")).toHaveCount(0);
  await page.locator(".post-title-link").first().click();
  await expect(page.locator(".article-views")).toContainText("27 次浏览");
  const callbackStillSafe = await page.evaluate((name) => {
    const callback = (
      window as unknown as Record<
        string,
        ((payload: unknown) => void) | undefined
      >
    )[name];
    if (typeof callback !== "function") return false;
    callback({ page_pv: 999999 });
    return true;
  }, oldCallback);
  expect(callbackStillSafe).toBe(true);
  await expect(page.locator(".article-views")).toContainText("27 次浏览");
  expect(calls).toBe(2);
  expect(errors).toEqual([]);
  await heldRoute?.abort().catch(() => {});
});

for (const failure of ["network", "invalid-data"] as const) {
  test(`${failure} leaves a readable article and an honest placeholder`, async ({
    page,
  }) => {
    await page.route(counterPattern, (route) =>
      failure === "network"
        ? route.abort()
        : replyWithCount(route, "not-a-number"),
    );
    await page.goto(await firstArticleUrl(page));
    await expect(page.locator(".article-views")).toHaveAttribute(
      "data-views-state",
      "unavailable",
    );
    await expect(page.locator(".article-views")).toContainText("— 次浏览");
    await expect(page.locator("#article-body")).toBeVisible();
  });
}

test("a slow service times out without blocking the article", async ({
  page,
}) => {
  let heldRoute: Route | undefined;
  await page.clock.install();
  await page.route(counterPattern, (route) => {
    heldRoute = route;
  });
  await page.goto(await firstArticleUrl(page));
  await expect.poll(() => Boolean(heldRoute)).toBe(true);
  await expect(page.locator("#article-body")).toBeVisible();
  await page.clock.fastForward(9000);
  await expect(page.locator(".article-views")).toHaveAttribute(
    "data-views-state",
    "unavailable",
  );
  await expect(page.locator(".article-views")).toContainText("— 次浏览");
  await heldRoute?.abort().catch(() => {});
});
