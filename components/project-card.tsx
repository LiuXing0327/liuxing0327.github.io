import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/projects";
import { assetPath } from "@/lib/site";
import { Icon, MeteorMark } from "./icons";

export function ProjectArtwork({
  large = false,
  compact = false,
  title = "流星的博客",
  category = "个人网站",
  technologies = "Markdown · RSS · 静态导出",
  status = "维护中",
  iconSrc,
  highlights = [],
}: {
  large?: boolean;
  compact?: boolean;
  title?: string;
  category?: string;
  technologies?: string;
  status?: string;
  iconSrc?: string;
  highlights?: string[];
}) {
  return (
    <div
      className={`project-artwork${large ? " large" : ""}${compact ? " compact" : ""}`}
      aria-hidden="true"
    >
      {compact ? (
        <div className="project-artwork-preview">
          {iconSrc ? (
            <Image
              src={assetPath(iconSrc)}
              alt=""
              width={88}
              height={88}
              className="project-app-icon"
              unoptimized
            />
          ) : (
            <MeteorMark size={76} />
          )}
        </div>
      ) : (
        <>
          <div className="project-artwork-header">
            <span>{category}</span>
            <span>项目介绍</span>
          </div>
          <div className={`project-artwork-body${large ? " large" : ""}`}>
            <span className="project-artwork-overline">{technologies}</span>
            <p className="project-artwork-title">{title}</p>
            {highlights.length > 0 && (
              <div className="project-artwork-highlights">
                {highlights.map((highlight) => (
                  <span key={highlight}>{highlight}</span>
                ))}
              </div>
            )}
            {iconSrc ? (
              <Image
                src={assetPath(iconSrc)}
                alt=""
                width={large ? 128 : 72}
                height={large ? 128 : 72}
                className="project-app-icon"
                unoptimized
              />
            ) : (
              <MeteorMark size={large ? 120 : 72} />
            )}
          </div>
          <div className="project-artwork-footer">
            <span />
            <span>{status}</span>
          </div>
        </>
      )}
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <Link
        href={project.href}
        className="project-art-link"
        aria-label={`了解${project.title}`}
      >
        <ProjectArtwork
          compact
          title={project.title}
          category={project.category}
          technologies={project.tags.join(" · ")}
          status={project.status}
          iconSrc={project.icon}
        />
      </Link>
      <div className="project-card-info">
        <div className="project-card-meta">
          <span>{project.category}</span>
          <span className="project-status">
            <i />
            {project.status}
          </span>
        </div>
        <Link href={project.href} className="project-title-link">
          <h3>{project.title}</h3>
          <Icon name="arrowUpRight" size={18} />
        </Link>
        <p>{project.description}</p>
        <div className="project-tech">
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
    </article>
  );
}
