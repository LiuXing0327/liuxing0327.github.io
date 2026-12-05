import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleTools } from "@/components/article-tools";
import { ArticleViews } from "@/components/article-views";
import { Icon } from "@/components/icons";
import { getAllPosts, getPost } from "@/lib/posts";
import { createPageMetadata } from "@/lib/metadata";
import { absoluteUrl, formatDate, site } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return createPageMetadata({
    title: post.title,
    description: post.description,
    path: `/posts/${post.slug}/`,
    publishedTime: post.date,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const posts = getAllPosts();
  const index = posts.findIndex((item) => item.slug === slug);
  const nextPost = posts[index + 1];
  const previousPost = posts[index - 1];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    image: absoluteUrl("/og-default.png"),
    author: { "@type": "Person", name: site.author, url: site.github },
    mainEntityOfPage: absoluteUrl(`/posts/${post.slug}/`),
  };
  return (
    <main id="main-content" className="container article-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Link href="/posts/" className="back-link">
        ← 返回文章
      </Link>
      <header className="article-header">
        <div className="post-meta">
          <span
            className={`category-label ${post.category === "随笔" ? "warm" : ""}`}
          >
            {post.category}
          </span>
          <span className="meta-dot">·</span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="meta-dot">·</span>
          <span className="reading-time">
            <Icon name="clock" size={14} />
            {post.readingMinutes} 分钟阅读
          </span>
          <ArticleViews key={post.slug} />
        </div>
        <h1>{post.title}</h1>
        <p>{post.description}</p>
        <div className="article-tags">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={`/posts/?tag=${encodeURIComponent(tag)}`}
              aria-label={`按标签筛选：${tag}`}
            >
              # {tag}
            </Link>
          ))}
        </div>
      </header>
      <details className="mobile-toc">
        <summary>
          <span>文章目录</span>
          <Icon name="chevron" size={18} />
        </summary>
        <nav aria-label="文章目录">
          {post.headings.length ? (
            post.headings.map((heading) => (
              <a
                key={heading.id}
                className={heading.level === 3 ? "toc-sub" : ""}
                href={`#${heading.id}`}
              >
                {heading.text}
              </a>
            ))
          ) : (
            <a href="#article-body">正文</a>
          )}
        </nav>
      </details>
      <div className="article-layout">
        <div className="article-column">
          {post.sample && (
            <div className="sample-notice">
              <Icon name="book" size={18} />
              <span>
                这是一篇示例文章，用于展示阅读效果。你可以在正式发布前替换它。
              </span>
            </div>
          )}
          <article
            id="article-body"
            className="prose"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
          <div className="article-end">
            <span className="article-end-mark">✳</span>
            <p>
              谢谢你读到这里。
              <br />
              <small>愿这些文字，刚好对你有一点帮助。</small>
            </p>
            <ArticleTools />
          </div>
          <nav className="article-pagination" aria-label="相邻文章">
            {previousPost && (
              <Link href={`/posts/${previousPost.slug}/`}>
                <small>← 更新的一篇</small>
                <strong>{previousPost.title}</strong>
              </Link>
            )}
            {nextPost && (
              <Link href={`/posts/${nextPost.slug}/`}>
                <small>继续阅读 →</small>
                <strong>{nextPost.title}</strong>
              </Link>
            )}
          </nav>
        </div>
        <aside className="article-toc">
          <div className="toc-inner">
            <span className="eyebrow">目录</span>
            <h2>文章目录</h2>
            <nav aria-label="文章目录">
              {post.headings.length ? (
                post.headings.map((heading) => (
                  <a
                    key={heading.id}
                    className={heading.level === 3 ? "toc-sub" : ""}
                    href={`#${heading.id}`}
                  >
                    {heading.text}
                  </a>
                ))
              ) : (
                <a href="#article-body">正文</a>
              )}
            </nav>
          </div>
        </aside>
      </div>
    </main>
  );
}
