import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

// Read source front matter independently of the site's filtering implementation.
// Nothing in this helper changes articles or makes drafts public.
const directory = path.join(process.cwd(), "content", "posts");
export const contentPosts = fs
  .readdirSync(directory)
  .filter((file) => file.endsWith(".md"))
  .map((file) => {
    const { data, content } = matter(
      fs.readFileSync(path.join(directory, file), "utf8"),
    );
    return {
      slug: file.slice(0, -3),
      title: String(data.title),
      description: String(data.description),
      category: String(data.category),
      tags: (data.tags ?? []) as string[],
      date:
        data.date instanceof Date
          ? data.date.toISOString().slice(0, 10)
          : String(data.date),
      draft: data.draft === true,
      content,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

export const publishedPosts = contentPosts.filter((post) => !post.draft);
export const draftPosts = contentPosts.filter((post) => post.draft);
export function postPath(post: { slug: string }) {
  return "/posts/" + post.slug + "/";
}
