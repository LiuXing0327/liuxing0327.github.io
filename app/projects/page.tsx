import { ProjectCard } from "@/components/project-card";
import { projects } from "@/lib/projects";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "作品",
  description: "流星的个人项目与作品记录。",
  path: "/projects/",
});

export default function ProjectsPage() {
  return (
    <main id="main-content" className="container interior-main">
      <div className="page-heading">
        <span className="eyebrow">项目</span>
        <h1>
          作品<span>。</span>
        </h1>
        <p>这里记录我开发和维护的个人项目。</p>
      </div>
      <div className="projects-page-grid">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </main>
  );
}
