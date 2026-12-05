"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PostSummary } from "@/lib/posts";
import { formatDate } from "@/lib/site";
import { Icon } from "./icons";

export function PostExplorer({
  posts,
  compact = false,
}: {
  posts: PostSummary[];
  compact?: boolean;
}) {
  const [category, setCategory] = useState("全部");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("newest");
  const [urlReady, setUrlReady] = useState(compact);
  const tags = useMemo(
    () => [...new Set(posts.flatMap((post) => post.tags))],
    [posts],
  );

  useEffect(() => {
    if (compact) return;
    function readFiltersFromUrl() {
      const params = new URLSearchParams(window.location.search);
      const requestedCategory = params.get("category");
      const requestedTag = params.get("tag") || "";
      setCategory(
        requestedCategory === "技术" || requestedCategory === "随笔"
          ? requestedCategory
          : "全部",
      );
      setTag(tags.includes(requestedTag) ? requestedTag : "");
      setSort(params.get("sort") === "oldest" ? "oldest" : "newest");
      setUrlReady(true);
    }

    readFiltersFromUrl();
    window.addEventListener("popstate", readFiltersFromUrl);
    return () => window.removeEventListener("popstate", readFiltersFromUrl);
  }, [compact, tags]);

  useEffect(() => {
    if (compact || !urlReady) return;
    const params = new URLSearchParams(window.location.search);
    if (category === "全部") params.delete("category");
    else params.set("category", category);
    if (tag) params.set("tag", tag);
    else params.delete("tag");
    if (sort === "newest") params.delete("sort");
    else params.set("sort", sort);
    const query = params.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", url);
  }, [category, compact, sort, tag, urlReady]);

  const filtered = posts.filter(
    (post) =>
      (category === "全部" || post.category === category) &&
      (!tag || post.tags.includes(tag)),
  );
  const ordered = sort === "oldest" ? [...filtered].reverse() : filtered;
  const visible = compact ? ordered.slice(0, 4) : ordered;

  return (
    <div className="post-explorer">
      <div className="post-toolbar">
        <div className="category-tabs" aria-label="文章分类">
          {["全部", "技术", "随笔"].map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
              {!compact && (
                <span>
                  {item === "全部"
                    ? posts.length
                    : posts.filter((post) => post.category === item).length}
                </span>
              )}
            </button>
          ))}
        </div>
        {compact ? (
          <span className="post-count">{filtered.length} 篇记录</span>
        ) : (
          <label className="sort-label">
            排序
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="newest">最新发布</option>
              <option value="oldest">最早发布</option>
            </select>
          </label>
        )}
      </div>
      {!compact && (
        <div className="tag-filters" aria-label="按标签筛选">
          <button
            className={!tag ? "selected" : ""}
            aria-pressed={!tag}
            onClick={() => setTag("")}
          >
            所有标签
          </button>
          {tags.map((item) => (
            <button
              key={item}
              className={tag === item ? "selected" : ""}
              aria-pressed={tag === item}
              onClick={() => setTag(tag === item ? "" : item)}
            >
              # {item}
            </button>
          ))}
        </div>
      )}
      {compact && tag && (
        <button className="active-filter" onClick={() => setTag("")}>
          #{tag}
          <Icon name="close" size={13} />
        </button>
      )}
      <div className="post-list" aria-live="polite">
        {visible.map((post) => (
          <article className="post-row" key={post.slug}>
            <div className="post-row-content">
              <div className="post-meta">
                <span
                  className={`category-label ${post.category === "随笔" ? "warm" : ""}`}
                >
                  {post.category}
                </span>
                <span className="meta-dot">·</span>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.sample && <span className="sample-label">示例</span>}
              </div>
              <Link href={`/posts/${post.slug}/`} className="post-title-link">
                <h3>{post.title}</h3>
                <Icon name="arrowUpRight" size={19} />
              </Link>
              <p className="post-description">{post.description}</p>
              <div className="post-row-bottom">
                <div className="post-tags">
                  {post.tags.slice(0, 3).map((item) => (
                    <button
                      key={item}
                      aria-pressed={tag === item}
                      onClick={() => setTag(tag === item ? "" : item)}
                    >
                      # {item}
                    </button>
                  ))}
                </div>
                <span className="reading-time">
                  <Icon name="clock" size={13} />
                  {post.readingMinutes} 分钟
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <div className="empty-state">
          <Icon name="book" size={32} />
          <h3>这里还没有对应的文章</h3>
          <p>换个分类或标签，继续探索吧。</p>
          <button
            className="text-link"
            onClick={() => {
              setCategory("全部");
              setTag("");
            }}
          >
            查看全部文章 <Icon name="arrow" size={16} />
          </button>
        </div>
      )}
      {compact && (
        <Link href="/posts/" className="all-posts-link">
          查看全部文章
          <Icon name="arrow" size={16} />
        </Link>
      )}
      {!compact && (
        <p className="list-end">
          {filtered.length
            ? `共 ${filtered.length} 篇文章`
            : "没有符合条件的文章"}
        </p>
      )}
    </div>
  );
}
