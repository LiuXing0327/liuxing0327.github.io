"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

export function ArticleTools() {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function updateProgress() {
      const article = document.getElementById("article-body");
      if (!article) return;
      const start = article.getBoundingClientRect().top + window.scrollY - 100;
      const distance = article.offsetHeight - window.innerHeight + 140;
      setProgress(
        Math.min(
          100,
          Math.max(0, ((window.scrollY - start) / Math.max(1, distance)) * 100),
        ),
      );
    }
    function announce(text: string) {
      setMessage(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(""), 2400);
    }
    const buttons = [
      ...document.querySelectorAll<HTMLPreElement>("#article-body pre"),
    ].map((pre) => {
      const button = document.createElement("button");
      button.className = "code-copy";
      button.textContent = "复制代码";
      button.type = "button";
      button.setAttribute("aria-label", "复制此段代码");
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText(
            pre.querySelector("code")?.textContent || "",
          );
          announce("代码已复制");
        } catch {
          announce("暂时无法复制，请手动选择代码");
        }
      };
      pre.appendChild(button);
      return button;
    });
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      buttons.forEach((button) => button.remove());
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("文章链接已复制");
    } catch {
      setMessage("暂时无法复制，可以从地址栏复制链接");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2400);
  }

  return (
    <>
      <div
        className="reading-progress"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
      <button className="share-button" onClick={copyLink}>
        <Icon name="link" size={16} />
        复制文章链接
      </button>
      <span role="status" className={`toast${message ? " visible" : ""}`}>
        {message}
      </span>
    </>
  );
}
