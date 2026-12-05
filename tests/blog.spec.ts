import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { publishedPosts, draftPosts, postPath } from "./content";

test("home, filtering, empty state and search work", async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".github-header")).toHaveCount(0);
  await expect(page.locator(".hero")).toHaveCount(0);
  await expect(page.locator(".page-entrance")).toBeVisible();
  await expect(page.locator(".silk-path-primary")).toHaveCSS(
    "animation-name",
    "silk-launch-retract",
  );
  await expect(page.locator(".home-main")).toHaveCSS(
    "padding-bottom",
    isMobile ? "36px" : "56px",
  );
  await expect(page.getByRole("heading", { name: "最近文章" })).toBeVisible();
  await expect(page.locator(".post-toolbar")).toHaveCSS(
    "border-bottom-width",
    "0px",
  );
  await expect(page.locator(".profile-card")).toHaveCSS(
    "border-top-width",
    "0px",
  );
  await expect(page.locator(".search-trigger kbd")).toHaveText("Ctrl K");
  await expect(page.locator(".rss-card")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "RSS 订阅" })).toBeVisible();
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.locator(".search-trigger")).toHaveCSS(
    "border-top-width",
    "1px",
  );
  await expect(page.locator(".search-trigger")).toHaveCSS(
    "border-top-style",
    "solid",
  );
  await expect(page.locator(".search-trigger")).toHaveCSS(
    "border-top-left-radius",
    "8px",
  );
  if (publishedPosts.slice(0, 4).some((post) => post.tags.length)) {
    await expect(page.locator(".post-tags button").first()).toHaveCSS(
      "border-top-left-radius",
      "8px",
    );
  }
  await expect(page.locator(".theme-trigger")).toHaveCSS(
    "border-top-left-radius",
    "8px",
  );
  await expect(page.locator(".category-tabs button.active")).toHaveCSS(
    "border-top-left-radius",
    "8px",
  );
  await expect(page.locator(".post-row")).toHaveCount(
    Math.min(4, publishedPosts.length),
  );
  if (publishedPosts.length) {
    await expect(page.locator(".post-row").first()).toBeVisible();
    await expect(page.locator(".post-title-link h3").first()).toHaveCSS(
      "font-size",
      isMobile ? "18px" : "21px",
    );
    await expect(page.locator(".post-description").first()).toHaveCSS(
      "font-size",
      "15px",
    );
  }
  await expect(page.locator(".home-profile")).toBeVisible();
  await expect(page.locator(".home-profile-avatar")).toHaveCSS(
    "width",
    isMobile ? "64px" : "96px",
  );
  await expect(page.locator(".home-profile h2")).toHaveCSS(
    "font-size",
    isMobile ? "20px" : "24px",
  );
  await expect(page.locator(".home-profile p")).toHaveCSS(
    "font-size",
    isMobile ? "12px" : "14px",
  );
  await expect(page.locator(".home-profile-stats")).toHaveCSS(
    "font-size",
    isMobile ? "11px" : "13px",
  );
  await expect(page.locator(".home-profile-stats")).toContainText(
    publishedPosts.length + " 篇文章",
  );
  await expect(page.locator(".home-profile-stats")).toContainText("1 个作品");
  await expect(page.locator(".project-title-link h3").last()).toHaveCSS(
    "font-size",
    "18px",
  );
  await expect(page.locator(".project-card-info > p").last()).toHaveCSS(
    "font-size",
    "13px",
  );
  await expect(page.locator(".project-card .project-app-icon")).toHaveAttribute(
    "src",
    "/wake-app-icon.png",
  );
  await expect(
    page.locator('.sidebar-socials a[aria-label="GitHub"]'),
  ).toHaveAttribute("href", "https://github.com/LiuXing0327");
  await expect(
    page.locator(
      '.sidebar-socials a[aria-label="发送邮件至 1926879119@qq.com"]',
    ),
  ).toHaveAttribute("href", "mailto:1926879119@qq.com");
  await expect(page.locator(".sidebar-socials a").first()).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  const profileBounds = await page.locator(".home-profile").boundingBox();
  const socialsBounds = await page.locator(".sidebar-socials").boundingBox();
  expect(profileBounds).not.toBeNull();
  expect(socialsBounds).not.toBeNull();
  if (profileBounds && socialsBounds)
    expect(
      socialsBounds.y - profileBounds.y - profileBounds.height,
    ).toBeLessThanOrEqual(15);
  await expect(page.locator(".home-profile .profile-person")).toHaveCSS(
    "flex-direction",
    isMobile ? "row" : "column",
  );
  await expect(page.locator(".home-sidebar > .home-profile")).toHaveCount(1);
  if (!isMobile) {
    const profileBounds = await page.locator(".home-sidebar").boundingBox();
    const articleBounds = await page.locator(".home-primary").boundingBox();
    expect(profileBounds).not.toBeNull();
    expect(articleBounds).not.toBeNull();
    if (profileBounds && articleBounds)
      expect(profileBounds.x + profileBounds.width).toBeLessThan(
        articleBounds.x,
      );
  }
  for (const category of ["技术", "随笔"]) {
    await page.getByRole("button", { name: category, exact: true }).click();
    const expected = publishedPosts
      .filter((post) => post.category === category)
      .slice(0, 4);
    await expect(page.locator(".post-row")).toHaveCount(expected.length);
    await expect(page.locator(".post-title-link h3")).toHaveText(
      expected.map((post) => post.title),
    );
    if (!expected.length)
      await expect(page.locator(".empty-state")).toBeVisible();
  }
  await expect(page.locator(".home-profile-avatar")).toBeVisible();
  await expect(page.locator(".profile-card h2")).toHaveText("流星");
  await page
    .getByRole("button", { name: "搜索文章（Ctrl 或 Command 加 K）" })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("border-top-left-radius", "18px");
  await expect(dialog.locator(".search-result")).toHaveCount(
    publishedPosts.length,
  );
  await dialog.getByRole("textbox").fill("__e2e_no_such_article_5be89f__");
  await expect(dialog.locator(".search-result")).toHaveCount(0);
  await expect(dialog.locator(".search-empty")).toBeVisible();
  const firstPost = publishedPosts[0];
  if (firstPost) {
    await dialog.getByRole("textbox").fill(firstPost.title);
    await dialog
      .locator('.search-result[href="' + postPath(firstPost) + '"]')
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      firstPost.title,
    );
    await expect(dialog).not.toBeVisible();
  } else {
    await page.getByRole("button", { name: "关闭搜索" }).click();
  }
  await page.goto("/posts/");
  await expect(page.getByRole("textbox", { name: "筛选文章" })).toHaveCount(0);
  await expect(page.locator(".post-title-link h3")).toHaveText(
    publishedPosts.map((post) => post.title),
  );
  for (const category of ["技术", "随笔"]) {
    const expected = publishedPosts.filter(
      (post) => post.category === category,
    );
    await page
      .locator(".category-tabs")
      .getByRole("button", { name: new RegExp("^" + category) })
      .click();
    await expect(page.locator(".post-row")).toHaveCount(expected.length);
    await expect
      .poll(() =>
        page.evaluate(() =>
          new URLSearchParams(location.search).get("category"),
        ),
      )
      .toBe(category);
    await page.reload();
    await expect(page.locator(".post-title-link h3")).toHaveText(
      expected.map((post) => post.title),
    );
    if (!expected.length) {
      await expect(page.locator(".empty-state")).toBeVisible();
      await page
        .getByRole("button", { name: "查看全部文章", exact: true })
        .click();
      await expect(page.locator(".post-row")).toHaveCount(
        publishedPosts.length,
      );
    }
  }
  await page
    .locator(".category-tabs")
    .getByRole("button", { name: /^全部/ })
    .click();
  const tag = publishedPosts.flatMap((post) => post.tags)[0];
  const tagged = tag
    ? publishedPosts.filter((post) => post.tags.includes(tag))
    : publishedPosts;
  if (tag) {
    await page
      .locator(".tag-filters")
      .getByRole("button", { name: "# " + tag, exact: true })
      .click();
    await expect(page.locator(".post-row")).toHaveCount(tagged.length);
    await expect
      .poll(() =>
        page.evaluate(() => new URLSearchParams(location.search).get("tag")),
      )
      .toBe(tag);
  }
  await page.locator(".sort-label select").selectOption("oldest");
  await expect
    .poll(() =>
      page.evaluate(() => new URLSearchParams(location.search).get("sort")),
    )
    .toBe("oldest");
  await page.reload();
  await expect(page.locator(".sort-label select")).toHaveValue("oldest");
  await expect(page.locator(".post-title-link h3")).toHaveText(
    [...tagged].reverse().map((post) => post.title),
  );
  if (tag)
    await expect
      .poll(() =>
        page.evaluate(() => new URLSearchParams(location.search).get("tag")),
      )
      .toBe(tag);
  for (const card of await page.locator(".post-row").all()) {
    await expect(card).toHaveCSS("border-top-left-radius", "10px");
    await expect(card).toHaveCSS("border-bottom-left-radius", "10px");
  }
  if (!isMobile) {
    await page.locator(".search-trigger").hover();
    await expect(page.locator(".search-trigger")).not.toHaveCSS(
      "transform",
      "none",
    );
  }
  expect(errors).toEqual([]);
});

test("Android project icon appears on its card and detail page", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.locator(".project-card .project-artwork-preview"),
  ).toHaveCount(1);
  await expect(
    page.locator(".project-card .project-artwork-title"),
  ).toHaveCount(0);
  await expect(page.locator(".project-card .project-app-icon")).toBeVisible();
  await expect(page.locator(".home-profile-stats")).toContainText("1 个作品");
  await page.goto("/projects/");
  await expect(page.locator(".project-card")).toHaveCount(1);
  await expect(page.locator(".project-title-link h3")).toHaveText("醒悟");
  await page.goto("/projects/liuxing-daily/");
  await expect(
    page.locator(".project-artwork.large .project-app-icon"),
  ).toBeVisible();
  await expect(page.locator(".project-screenshots-grid img")).toHaveCount(3);
  await expect(
    page.locator(
      ".project-screenshots-grid img[src*='wake-screenshot-settings']",
    ),
  ).toBeVisible();
  const version = await page.locator(".project-facts dd").nth(3).innerText();
  const download = page.locator(".project-actions .button-primary");
  const href = await download.getAttribute("href");
  expect(href).toMatch(
    /^https:\/\/github\.com\/LiuXing0327\/LiuXingDaily\/releases\//,
  );
  if (href?.includes("/releases/download/")) {
    expect(version).not.toBe("见 GitHub 发布页");
    await expect(download).toHaveText(`下载 APK · ${version}`);
  } else {
    await expect(download).toHaveText("前往 GitHub 下载");
    expect(href).toMatch(/\/releases\/(?:latest|tag\/.+)$/);
  }
});

test("published articles render their title, contents and copy controls", async ({
  page,
  context,
  isMobile,
}) => {
  test.skip(
    !publishedPosts.length,
    "There are no published articles to navigate to.",
  );
  const post =
    publishedPosts.find(
      (item) =>
        item.content.includes(String.fromCharCode(96).repeat(3)) ||
        item.content.includes("~~~"),
    ) ?? publishedPosts[0];
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(postPath(post));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(post.title);
  await expect(page.locator("#article-body")).toHaveCSS("font-size", "16px");
  const headings = await page
    .locator("#article-body h2, #article-body h3")
    .evaluateAll((nodes) => nodes.map((node) => node.id));
  const expectedAnchors = headings.length ? headings : ["article-body"];
  for (const selector of [".article-toc nav a", ".mobile-toc nav a"]) {
    const links = await page
      .locator(selector)
      .evaluateAll((nodes) =>
        nodes.map((node) =>
          decodeURIComponent(node.getAttribute("href")!.slice(1)),
        ),
      );
    expect(links).toEqual(expectedAnchors);
  }
  if (isMobile) {
    await expect(page.locator(".mobile-toc")).toBeVisible();
    await page.locator(".mobile-toc summary").click();
    await expect(page.locator(".mobile-toc nav")).toBeVisible();
  } else {
    await expect(page.locator(".article-toc nav")).toBeVisible();
    await expect(page.locator(".mobile-toc")).toBeHidden();
  }
  const code = page.locator("#article-body pre code").first();
  if (await code.count()) {
    const expectedCode = await code.textContent();
    await page.getByRole("button", { name: "复制此段代码" }).first().click();
    await expect(page.getByRole("status")).toHaveText("代码已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      expectedCode,
    );
  }
  await page.getByRole("button", { name: "复制文章链接" }).click();
  await expect(page.getByRole("status")).toHaveText("文章链接已复制");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    page.url(),
  );
  const tag = post.tags[0];
  if (tag) {
    await page
      .getByRole("link", { name: "按标签筛选：" + tag, exact: true })
      .click();
    await expect
      .poll(() =>
        page.evaluate(() => new URLSearchParams(location.search).get("tag")),
      )
      .toBe(tag);
    await expect(page.locator(".post-title-link h3")).toHaveText(
      publishedPosts
        .filter((item) => item.tags.includes(tag))
        .map((item) => item.title),
    );
  }
});

test("all pages fit the viewport and mobile navigation works", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "展开导航" }).click();
    await page
      .getByRole("navigation", { name: "主导航" })
      .getByRole("link", { name: "作品" })
      .click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.getByRole("button", { name: "展开导航" })).toBeVisible();
  }
  for (const route of [
    "/",
    "/posts/",
    "/about/",
    "/projects/",
    "/projects/liuxing-daily/",
    ...publishedPosts.map(postPath),
  ]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(page.getByRole("main")).toBeVisible();
    if (route === "/about/")
      await expect(page.locator(".about-avatar img")).toHaveAttribute(
        "alt",
        "流星的头像",
      );
  }
});

test("reduced motion keeps short fades and disables continuous motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const card of await page.locator(".post-row").all()) {
    await expect(card).toHaveCSS("animation-name", "meteor-fade-in");
    await expect(card).toHaveCSS("animation-duration", "0.18s");
  }
  await expect(page.locator(".profile-card")).toHaveCSS(
    "animation-name",
    "meteor-fade-in",
  );
  await expect(page.locator(".page-entrance")).toHaveCSS("display", "none");
  await page.locator(".search-trigger").hover();
  await expect(page.locator(".search-trigger")).toHaveCSS("transform", "none");
});

test("exported links, feed, metadata and 404 resolve without a Next.js server", async ({
  request,
}) => {
  const home = await request.get("/");
  const html = await home.text();
  const urls = [...html.matchAll(/href="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((href) => href.startsWith("/") && !href.startsWith("//"));
  for (const url of new Set(urls))
    expect((await request.get(url)).ok(), url).toBeTruthy();
  expect(html).toContain('lang="zh-CN"');
  expect(html).toContain('rel="canonical"');
  const feed = await request.get("/feed.xml");
  expect(feed.ok()).toBeTruthy();
  expect(await feed.text()).toContain("<rss");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("/projects/liuxing-daily/");
  expect(html).toContain('property="og:image"');
  expect(html).toContain('name="twitter:card"');
  expect((await request.get("/robots.txt")).ok()).toBeTruthy();
  const missing = await request.get("/this-page-does-not-exist/");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("页面不存在");
});

test("drafts stay out of public listings, search, feeds, sitemap and static pages", async ({
  page,
  request,
}) => {
  for (const route of ["/", "/posts/"]) {
    await page.goto(route);
    const expected =
      route === "/" ? publishedPosts.slice(0, 4) : publishedPosts;
    await expect(page.locator(".post-title-link h3")).toHaveText(
      expected.map((post) => post.title),
    );
    for (const post of draftPosts)
      await expect(
        page.locator('a[href="' + postPath(post) + '"]'),
      ).toHaveCount(0);
  }
  await page
    .getByRole("button", { name: "搜索文章（Ctrl 或 Command 加 K）" })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".search-result")).toHaveCount(
    publishedPosts.length,
  );
  expect(
    await dialog
      .locator(".search-result")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))),
  ).toEqual(publishedPosts.map(postPath));
  for (const post of draftPosts) {
    await dialog.getByRole("textbox").fill(post.title);
    await expect(
      dialog.locator('a[href="' + postPath(post) + '"]'),
    ).toHaveCount(0);
  }
  const feed = await request.get("/feed.xml");
  const sitemap = await request.get("/sitemap.xml");
  expect(feed.ok()).toBeTruthy();
  expect(sitemap.ok()).toBeTruthy();
  const feedText = await feed.text();
  const sitemapText = await sitemap.text();
  expect([...feedText.matchAll(/<item>/g)].length).toBe(publishedPosts.length);
  for (const post of publishedPosts) {
    expect(feedText).toContain(postPath(post));
    expect(sitemapText).toContain(postPath(post));
  }
  for (const post of draftPosts) {
    expect(feedText).not.toContain(postPath(post));
    expect(sitemapText).not.toContain(postPath(post));
    expect((await request.get(postPath(post))).status()).toBe(404);
    expect(
      fs.existsSync(path.join(process.cwd(), "out", "posts", post.slug)),
    ).toBe(false);
  }
});
