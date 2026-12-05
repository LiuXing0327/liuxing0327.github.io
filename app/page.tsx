import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { PostExplorer } from "@/components/post-explorer";
import { ProjectCard } from "@/components/project-card";
import { getAllPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import { assetPath, site } from "@/lib/site";

export const metadata = createPageMetadata();

export default function Home() {
  const posts = getAllPosts();
  return (
    <>
      <main id="main-content" className="container home-main">
        <h1 className="sr-only">
          {site.name}：开发与逆向笔记、生活随记与个人项目
        </h1>
        <div className="home-grid">
          <aside className="home-sidebar">
            <section
              className="profile-card home-profile"
              aria-labelledby="profile-title"
            >
              <div className="profile-person">
                <Image
                  className="profile-avatar home-profile-avatar"
                  src={assetPath("/author-avatar.jpg")}
                  alt=""
                  width={96}
                  height={96}
                  sizes="96px"
                />
                <div>
                  <h2 id="profile-title">流星</h2>
                  <div className="home-profile-stats" aria-label="内容统计">
                    <span>
                      <strong>{posts.length}</strong> 篇文章
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      <strong>{projects.length}</strong> 个作品
                    </span>
                  </div>
                  <p>开发与逆向笔记，生活里的碎碎念，还有自己做的小项目。</p>
                </div>
              </div>
              <Link href="/about/" className="profile-more">
                关于流星
                <Icon name="arrowUpRight" size={15} />
              </Link>
            </section>
            <div className="sidebar-socials" role="group" aria-label="联系方式">
              <a
                href={site.github}
                aria-label="GitHub"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="github" size={21} />
              </a>
              <a
                href={`mailto:${site.email}`}
                aria-label={`发送邮件至 ${site.email}`}
              >
                <Icon name="mail" size={21} />
              </a>
            </div>
          </aside>
          <div className="home-primary">
            <section aria-labelledby="recent-title">
              <div className="section-heading">
                <div className="section-title">
                  <h2 id="recent-title">最近文章</h2>
                </div>
                <span className="section-caption">由新到旧</span>
              </div>
              <PostExplorer posts={posts} compact />
            </section>
            <section className="home-projects" aria-labelledby="projects-title">
              <div className="section-heading">
                <div className="section-title">
                  <h2 id="projects-title">作品</h2>
                </div>
                <Link href="/projects/" className="text-link small">
                  查看全部
                  <Icon name="arrow" size={15} />
                </Link>
              </div>
              <div className="project-grid">
                {projects.slice(0, 2).map((project) => (
                  <ProjectCard key={project.slug} project={project} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
