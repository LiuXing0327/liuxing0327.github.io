import fs from "node:fs";
import path from "node:path";

const [, , slug, ...titleWords] = process.argv;
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(
    '用法：npm run new:post -- my-first-post "文章标题"\n文件名只使用小写英文、数字和连字符。',
  );
  process.exit(1);
}
const title = titleWords.join(" ") || "新的手记";
const parts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).formatToParts(new Date());
const part = (name) => parts.find((item) => item.type === name).value;
const date = `${part("year")}-${part("month")}-${part("day")}`;
const destination = path.join(process.cwd(), "content", "posts", `${slug}.md`);
const content = `---\ntitle: ${JSON.stringify(title)}\ndescription: "在这里写一句文章摘要。"\ndate: "${date}"\ncategory: "技术"\ntags: ["学习笔记"]\ndraft: true\n---\n\n从这里开始，记录你的想法。\n\n## 第一个小标题\n\n正文内容。\n`;
try {
  fs.writeFileSync(destination, content, { flag: "wx" });
  console.log(
    `已创建草稿：content/posts/${slug}.md\n写完后，将 draft 改为 false，再重新构建发布。`,
  );
} catch (error) {
  if (error.code === "EEXIST") {
    console.error("同名文章已存在，未覆盖。请换一个文件名。");
    process.exit(1);
  }
  throw error;
}
