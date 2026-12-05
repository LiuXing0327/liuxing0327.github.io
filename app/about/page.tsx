import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { assetPath, site } from "@/lib/site";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "关于流星",
  description: site.description,
  path: "/about/",
});

export default function AboutPage() {
  return (
    <main id="main-content" className="container interior-main about-main">
      <div className="page-heading">
        <span className="eyebrow">关于</span>
        <h1>关于我</h1>
        <p>记录技术，也记录生活。</p>
      </div>
      <div className="about-grid">
        <section className="about-letter">
          <span className="letter-greeting">你好，我是流星。</span>
          <div className="prose">
            <p>
              平时做一些开发，也做逆向分析。这里记录遇到的问题、分析过程和自己做的小项目，偶尔也写些生活里的碎碎念。
            </p>
            <h2>这里会写些什么</h2>
            <p>
              <strong>技术笔记</strong>
              ：开发实践、逆向分析，以及遇到问题时的排查过程和解决方法。
            </p>
            <p>
              <strong>随笔</strong>
              ：生活里的小事、偶尔的想法，以及还没想明白的事。
            </p>
            <p>
              <strong>项目</strong>
              ：记录自己做过的小项目，比如本地日记应用「
              <Link href="/projects/liuxing-daily/">醒悟</Link>」。
            </p>
            <h2>找到我</h2>
            <p>
              可以在 GitHub
              上看看我在做的项目，也可以去吾爱破解看看我之前的分享。有想交流的内容，欢迎给我发邮件。
            </p>
            <div className="about-contact-links">
              <a
                href={site.github}
                className="button button-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="github" size={18} />
                GitHub 上见
                <Icon name="arrowUpRight" size={16} />
              </a>
              <div className="about-contact-secondary">
                <a
                  href={`mailto:${site.email}`}
                  className="text-link"
                  aria-label={`发送邮件至 ${site.email}`}
                >
                  <Icon name="mail" size={18} />
                  发邮件
                </a>
                <a
                  href={site.forum}
                  className="text-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="book" size={18} />
                  吾爱破解
                  <Icon name="arrowUpRight" size={15} />
                </a>
              </div>
            </div>
          </div>
          <span className="letter-signature">流星</span>
        </section>
        <aside>
          <div className="about-identity">
            <div className="about-avatar">
              <Image
                src={assetPath("/author-avatar.jpg")}
                alt="流星的头像"
                fill
                sizes="(max-width: 640px) 86px, 126px"
              />
            </div>
            <h2>流星</h2>
            <p>记录生活，也做一些自己想用的小工具。</p>
          </div>
          <Link href="/posts/" className="about-read-link">
            查看文章
            <Icon name="arrow" size={17} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
