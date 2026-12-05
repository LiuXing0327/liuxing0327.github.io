"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { PostSummary } from "@/lib/posts";
import { Icon, MeteorMark } from "./icons";
import { ThemeToggle } from "./theme-toggle";

const navigation = [
  { href: "/", label: "首页" },
  { href: "/posts/", label: "文章" },
  { href: "/projects/", label: "作品" },
  { href: "/about/", label: "关于" },
];

export function Header({ posts }: { posts: PostSummary[] }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const results = posts.filter((post) =>
    `${post.title} ${post.description} ${post.category} ${post.tags.join(" ")}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );

  function openSearch() {
    setMenuOpen(false);
    dialog.current?.showModal();
    searchInput.current?.focus();
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dialog.current?.showModal();
        searchInput.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="流星的博客首页">
            <span className="brand-mark">
              <MeteorMark size={29} />
            </span>
            <span className="brand-type">流星的博客</span>
          </Link>
          <nav
            className={`main-nav${menuOpen ? " is-open" : ""}`}
            aria-label="主导航"
          >
            {navigation.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                aria-current={
                  (
                    href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(href.replace(/\/$/, ""))
                  )
                    ? "page"
                    : undefined
                }
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="search-trigger"
              onClick={openSearch}
              aria-label="搜索文章（Ctrl 或 Command 加 K）"
            >
              <Icon name="search" size={18} />
              <span>搜索</span>
              <kbd>Ctrl K</kbd>
            </button>
            <ThemeToggle />
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "收起导航" : "展开导航"}
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        className="search-dialog"
        aria-labelledby="search-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="search-dialog-inner">
          <div className="search-dialog-heading">
            <span id="search-title">搜索文章</span>
            <button
              className="icon-button"
              aria-label="关闭搜索"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="dialog-input-wrap">
            <Icon name="search" />
            <input
              ref={searchInput}
              aria-label="搜索文章标题、摘要或标签"
              placeholder="搜索文章、关键词或标签…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="search-results" aria-live="polite">
            <p className="search-results-label">
              {query ? `找到 ${results.length} 篇文章` : "全部文章"}
            </p>
            {results.map((post) => (
              <Link
                className="search-result"
                key={post.slug}
                href={`/posts/${post.slug}/`}
                onClick={() => dialog.current?.close()}
              >
                <span
                  className={`search-result-icon ${post.category === "随笔" ? "warm" : ""}`}
                >
                  <Icon name={post.category === "技术" ? "code" : "pen"} />
                </span>
                <span>
                  <strong>{post.title}</strong>
                  <small>
                    {post.category} · {post.tags.join(" / ")}
                  </small>
                </span>
                <Icon name="arrowUpRight" size={17} />
              </Link>
            ))}
            {!results.length && (
              <div className="search-empty">
                <Icon name="search" size={28} />
                <p>暂时没有找到，换个关键词试试。</p>
              </div>
            )}
          </div>
          <div className="search-dialog-footer">
            <span>搜索标题、摘要和标签</span>
            <span>
              <kbd>Esc</kbd> 关闭
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
