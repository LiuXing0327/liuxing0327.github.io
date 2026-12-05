import { test, expect } from "@playwright/test";
import { renderMarkdown, getPost } from "../lib/posts";
import { assetPath } from "../lib/site";
import { draftPosts } from "./content";

test("Markdown fixtures retain tables, highlighting and heading anchors", async () => {
  const { html, headings } = await renderMarkdown(
    [
      "## Notes",
      "A **small** note.",
      "### Example",
      "~~~ts",
      'const message = "hello";',
      "~~~",
      "| 功能 | 状态 |",
      "| --- | --- |",
      "| 日记 | 可用 |",
      "",
      "> 一句引用。",
      "",
      "- [x] 已完成",
      "",
      "## Notes",
    ].join("\n"),
  );
  expect(headings).toEqual([
    { id: "notes", text: "Notes", level: 2 },
    { id: "example", text: "Example", level: 3 },
    { id: "notes-1", text: "Notes", level: 2 },
  ]);
  expect(html).toContain('<h2 id="notes">Notes</h2>');
  expect(html).toContain('<h3 id="example">Example</h3>');
  expect(html).toContain('<span class="hljs-keyword">const</span>');
  expect(html).toContain("<th>功能</th>");
  expect(html).toContain("<td>可用</td>");
  expect(html).toContain("<strong>small</strong>");
  expect(html).toContain("<blockquote>");
  expect(html).toContain('type="checkbox"');
});

test("Markdown sanitizes unsafe markup and keeps safe links and images", async () => {
  const { html } = await renderMarkdown(
    [
      '<script>alert("xss")</script>',
      "",
      "[unsafe](javascript:alert(1))",
      "",
      "[safe](https://example.com/)",
      "",
      "[文章](/posts/example/)",
      "",
      "![说明](/images/example.png)",
    ].join("\n"),
  );
  expect(html).not.toMatch(/<script|javascript:|onerror=/i);
  expect(html).toContain('target="_blank"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('href="' + assetPath("/posts/example/") + '"');
  expect(html).toContain('src="' + assetPath("/images/example.png") + '"');
  expect(html).toContain('loading="lazy"');
});

test("short notes need no headings and drafts cannot be loaded as articles", async () => {
  const result = await renderMarkdown("先留下这几句。\n\n**第一篇碎碎念。**");
  expect(result.headings).toEqual([]);
  expect(result.html).toContain("<strong>第一篇碎碎念。</strong>");
  for (const post of draftPosts)
    expect(await getPost(post.slug)).toBeUndefined();
});
