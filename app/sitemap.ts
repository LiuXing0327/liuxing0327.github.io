import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { projects } from "@/lib/projects";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/posts/", "/projects/", "/about/"].map((path) => ({
      url: absoluteUrl(path),
    })),
    ...projects.map((project) => ({ url: absoluteUrl(project.href) })),
    ...getAllPosts().map((post) => ({
      url: absoluteUrl(`/posts/${post.slug}/`),
      lastModified: `${post.date}T00:00:00+08:00`,
    })),
  ];
}
