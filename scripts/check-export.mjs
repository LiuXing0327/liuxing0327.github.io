import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const output = path.resolve("out");
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://liuxing0327.github.io" + basePath
).replace(/\/$/, "");
const absolute = (route) =>
  new URL(route.replace(/^\//, ""), siteUrl + "/").href;
const decode = (value) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");
const attribute = (tag, name) => {
  const value = tag.match(new RegExp("\\s" + name + '="([^"]*)"'))?.[1];
  return value === undefined ? undefined : decode(value);
};
function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}
function checkResource(url, from) {
  const pathname = new URL(url, "https://local.invalid").pathname;
  assert(
    !basePath || pathname === basePath || pathname.startsWith(basePath + "/"),
    from + ": missing deployment prefix in " + url,
  );
  const local = decodeURIComponent(pathname.slice(basePath.length)).replace(
    /^\//,
    "",
  );
  let target = path.resolve(output, local);
  assert(
    target === output || target.startsWith(output + path.sep),
    "Path escapes out/: " + url,
  );
  if (existsSync(target) && statSync(target).isDirectory())
    target = path.join(target, "index.html");
  assert(existsSync(target), from + ": missing exported resource " + url);
}
assert(existsSync(output), "Build the static site before checking it.");
const pages = filesIn(output).filter((file) => {
  const relative = path.relative(output, file).replaceAll("\\", "/");
  return (
    file.endsWith(".html") && !/^(404(?:\.html|\/)|_not-found\/)/.test(relative)
  );
});
assert(pages.length > 0, "No exported HTML pages found.");
let resources = 0;
for (const file of pages) {
  const relative = path.relative(output, file).replaceAll("\\", "/");
  const route = "/" + relative.replace(/index\.html$/, "");
  const html = readFileSync(file, "utf8");
  const tags = html.match(/<(?:a|link|img|script|meta)\b[^>]*>/g) || [];
  const meta = (key) => {
    const tag = tags.find(
      (tag) =>
        attribute(tag, "property") === key || attribute(tag, "name") === key,
    );
    return tag ? attribute(tag, "content") : undefined;
  };
  assert.equal(
    (html.match(/<h1(?:\s|>)/g) || []).length,
    1,
    route + ": expected one main heading",
  );
  const canonical = tags.find((tag) => attribute(tag, "rel") === "canonical");
  assert.equal(
    canonical && attribute(canonical, "href"),
    absolute(route),
    route + ": incorrect canonical",
  );
  const rss = tags.find(
    (tag) => attribute(tag, "type") === "application/rss+xml",
  );
  assert.equal(
    rss && attribute(rss, "href"),
    absolute("/feed.xml"),
    route + ": missing RSS discovery",
  );
  assert.equal(
    meta("og:url"),
    absolute(route),
    route + ": incorrect social URL",
  );
  assert(meta("og:title"), route + ": missing social title");
  assert.equal(
    meta("og:description"),
    meta("description"),
    route + ": social description differs",
  );
  assert.equal(
    meta("twitter:description"),
    meta("description"),
    route + ": Twitter description differs",
  );
  const image = meta("og:image");
  assert(image, route + ": missing share image");
  assert.equal(meta("twitter:image"), image, route + ": social images differ");
  assert(
    image.startsWith(siteUrl + "/"),
    route + ": share image has incorrect site URL",
  );
  const expectedImage =
    route === "/projects/liuxing-daily/" ? "/og-wake.png" : "/og-default.png";
  assert.equal(
    image,
    absolute(expectedImage),
    route + ": incorrect share image",
  );
  checkResource(new URL(image).pathname, route);
  for (const tag of tags) {
    for (const name of ["href", "src"]) {
      const value = attribute(tag, name);
      if (value?.startsWith("/") && !value.startsWith("//")) {
        checkResource(value, route);
        resources++;
      }
    }
  }
}
console.log(
  "Export verified: " +
    pages.length +
    " pages, " +
    resources +
    " local references; basePath=" +
    (basePath || "/") +
    ".",
);
