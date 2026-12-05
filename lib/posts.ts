import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize from "rehype-sanitize";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import type { Root, Element, RootContent } from "hast";
import { assetPath } from "./site";

export type Category = "技术" | "随笔";
export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: Category;
  tags: string[];
  readingMinutes: number;
  sample: boolean;
};
export type Heading = { id: string; text: string; level: number };

const contentDirectory = path.join(process.cwd(), "content", "posts");

function requiredString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${file}: ${field} 必须是非空字符串。`);
  }
  return value.trim();
}

export const getAllPosts = cache((): PostSummary[] => {
  return fs
    .readdirSync(contentDirectory)
    .filter((file) => file.endsWith(".md"))
    .flatMap((file) => {
      const slug = file.slice(0, -3);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(`${file}: 文件名请使用小写英文字母、数字和连字符。`);
      }
      const { data, content } = matter(
        fs.readFileSync(path.join(contentDirectory, file), "utf8"),
      );
      for (const field of ["draft", "sample"]) {
        if (data[field] !== undefined && typeof data[field] !== "boolean") {
          throw new Error(`${file}: ${field} 必须是 true 或 false。`);
        }
      }
      if (data.draft) return [];
      const date =
        data.date instanceof Date
          ? data.date.toISOString().slice(0, 10)
          : requiredString(data.date, "date", file);
      const parsedDate = new Date(`${date}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
      ) {
        throw new Error(`${file}: date 请使用有效的 YYYY-MM-DD 日期。`);
      }
      if (data.category !== "技术" && data.category !== "随笔") {
        throw new Error(`${file}: category 必须是「技术」或「随笔」。`);
      }
      if (
        data.tags !== undefined &&
        (!Array.isArray(data.tags) ||
          data.tags.some(
            (tag: unknown) => typeof tag !== "string" || !tag.trim(),
          ))
      ) {
        throw new Error(`${file}: tags 必须是字符串数组。`);
      }
      const chineseCharacters = (content.match(/[\u3400-\u9fff]/g) || [])
        .length;
      const words = content
        .replace(/[\u3400-\u9fff]/g, " ")
        .split(/\s+/)
        .filter(Boolean).length;
      return [
        {
          slug,
          title: requiredString(data.title, "title", file),
          description: requiredString(data.description, "description", file),
          date,
          category: data.category as Category,
          tags: [...new Set<string>(data.tags || [])],
          readingMinutes: Math.max(
            1,
            Math.ceil(chineseCharacters / 320 + words / 200),
          ),
          sample: data.sample === true,
        },
      ];
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
    );
});

function nodeText(node: RootContent): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(nodeText).join("") : "";
}

export async function renderMarkdown(content: string) {
  const headings: Heading[] = [];
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeSlug)
    .use(rehypeHighlight, { detect: false })
    .use(() => (tree: Root) => {
      function walk(nodes: RootContent[]) {
        for (const node of nodes) {
          if (node.type !== "element") continue;
          const element: Element = node;
          if (/^h[23]$/.test(element.tagName)) {
            headings.push({
              id: String(element.properties.id),
              text: nodeText(element),
              level: Number(element.tagName[1]),
            });
          }
          for (const attribute of ["href", "src"] as const) {
            const value = element.properties[attribute];
            if (typeof value === "string")
              element.properties[attribute] = assetPath(value);
          }
          if (element.tagName === "img") element.properties.loading = "lazy";
          if (
            element.tagName === "a" &&
            /^https?:\/\//.test(String(element.properties.href))
          ) {
            element.properties.target = "_blank";
            element.properties.rel = ["noopener", "noreferrer"];
          }
          walk(element.children);
        }
      }
      walk(tree.children);
    })
    .use(rehypeStringify)
    .process(content);

  return { html: String(result), headings };
}

export const getPost = cache(async (slug: string) => {
  const summary = getAllPosts().find((post) => post.slug === slug);
  if (!summary) return undefined;
  const { content } = matter(
    fs.readFileSync(path.join(contentDirectory, `${summary.slug}.md`), "utf8"),
  );
  return { ...summary, ...(await renderMarkdown(content)) };
});
