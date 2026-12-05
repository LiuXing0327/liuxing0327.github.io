"use client";

import { useEffect, useState } from "react";
import { isLocalHostname, requestArticleViews } from "@/lib/page-views";
import { Icon } from "./icons";

type ViewState =
  | { status: "loading" | "local" | "unavailable"; count: null }
  | { status: "ready"; count: number };

export function ArticleViews() {
  const [state, setState] = useState<ViewState>({
    status: "loading",
    count: null,
  });

  useEffect(() => {
    let startTimer: number | undefined;
    let cancelRequest: (() => void) | undefined;
    const start = () => {
      // Defer past the current commit so Strict Mode doesn't count twice.
      startTimer = window.setTimeout(() => {
        if (
          process.env.NODE_ENV !== "production" ||
          isLocalHostname(window.location.hostname)
        ) {
          setState({ status: "local", count: null });
          return;
        }
        cancelRequest = requestArticleViews((count) => {
          setState(
            count === null
              ? { status: "unavailable", count: null }
              : { status: "ready", count },
          );
        });
      }, 0);
    };

    // The optional counter must not hold up the document's load event.
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(startTimer);
      cancelRequest?.();
    };
  }, []);

  const title =
    state.status === "local"
      ? "本地预览不记录浏览量，部署到正式网站后获取统计"
      : state.status === "unavailable"
        ? "浏览量暂时无法获取，不影响文章阅读"
        : "文章浏览量（PV），由不蒜子提供";

  return (
    <span className="article-views-meta">
      <span className="meta-dot" aria-hidden="true">
        ·
      </span>
      <span
        className="article-views"
        data-views-state={state.status}
        title={title}
        aria-live="polite"
      >
        <Icon name="eye" size={14} />
        <span>
          {state.count === null ? "—" : state.count.toLocaleString("zh-CN")}{" "}
          次浏览
        </span>
      </span>
    </span>
  );
}
