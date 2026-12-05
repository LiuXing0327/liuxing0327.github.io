"use client";

import { useId, useRef, useState } from "react";
import { absoluteUrl, assetPath } from "@/lib/site";
import { Icon } from "./icons";

export function RssSubscribe() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const [status, setStatus] = useState("");
  const feedUrl = absoluteUrl("/feed.xml");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setStatus("订阅地址已复制，可粘贴到 RSS 阅读器。");
    } catch {
      inputRef.current?.focus();
      inputRef.current?.select();
      setStatus("自动复制不可用，已选中地址，请手动复制。");
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setStatus("");
          dialogRef.current?.showModal();
        }}
      >
        <Icon name="rss" size={13} />
        RSS 订阅
      </button>
      <dialog
        ref={dialogRef}
        className="rss-dialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={() => triggerRef.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="rss-dialog-content">
          <div className="rss-dialog-heading">
            <h2 id={titleId}>订阅新文章</h2>
            <button
              type="button"
              className="rss-close"
              aria-label="关闭订阅说明"
              onClick={() => dialogRef.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <p id={descriptionId}>
            RSS 可以把博客的新文章汇总到你的阅读器中，无需每天回来查看。
          </p>
          <ol>
            <li>复制下面的订阅地址。</li>
            <li>在 RSS 阅读器中选择「添加订阅」，粘贴地址。</li>
            <li>阅读器刷新后，就能查看博客的新文章。</li>
          </ol>
          <label htmlFor={inputId}>订阅地址</label>
          <input
            ref={inputRef}
            id={inputId}
            value={feedUrl}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
            spellCheck={false}
          />
          <div className="rss-dialog-actions">
            <button
              type="button"
              className="button button-primary"
              onClick={copyAddress}
            >
              复制订阅地址
            </button>
            <a
              href={assetPath("/feed.xml")}
              target="_blank"
              rel="noopener noreferrer"
            >
              查看 XML 源文件 ↗
            </a>
          </div>
          <p className="rss-status" role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </dialog>
    </>
  );
}
