export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(
  /\/$/,
  "",
);

export const site = {
  name: "流星的博客",
  author: "流星",
  description: "流星的个人博客，记录开发笔记、逆向分析、生活随笔与个人项目。",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    `https://liuxing0327.github.io${basePath}`
  ).replace(/\/$/, ""),
  github: "https://github.com/LiuXing0327",
  email: "1926879119@qq.com",
  forum: "https://www.52pojie.cn/home.php?mod=space&uid=2355817",
};

export function absoluteUrl(path = "/") {
  return new URL(path.replace(/^\//, ""), `${site.url}/`).toString();
}

export function assetPath(path: string) {
  return path.startsWith("/") && !path.startsWith("//")
    ? `${basePath}${path}`
    : path;
}

export function formatDate(date: string, short = false) {
  const [year, month, day] = date.split("-");
  return short
    ? `${month}.${day}`
    : `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}
