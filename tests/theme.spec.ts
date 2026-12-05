import { test, expect } from "@playwright/test";
import { publishedPosts } from "./content";

async function toggleTheme(page: import("@playwright/test").Page) {
  await page
    .getByRole("button", { name: "切换浅色/深色主题", exact: true })
    .click();
}

test("system theme overrides old preferences and manual toggles are temporary", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem("meteor-notes-theme", "light");
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveCSS("--background", "#12140e");
  await expect(page.locator("html")).toHaveCSS("--blue", "#b1d18a");
  await expect(page.locator(".theme-trigger")).toHaveCSS(
    "background-color",
    "rgb(30, 32, 26)",
  );
  await expect(page.locator(".post-row")).toHaveCount(
    Math.min(4, publishedPosts.length),
  );
  for (const card of await page.locator(".post-row").all()) {
    await expect(card).toHaveCSS("background-color", "rgb(30, 32, 26)");
    await expect(card).toHaveCSS("border-top-left-radius", "10px");
    await expect(card).toHaveCSS("border-bottom-left-radius", "10px");
  }
  expect(
    await page.evaluate(() => localStorage.getItem("meteor-notes-theme")),
  ).toBeNull();

  await toggleTheme(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveCSS("--background", "#f9faef");
  await expect(page.locator("html")).toHaveCSS("--blue", "#4c662b");
  await page.mouse.move(0, 0);
  await expect(page.locator(".theme-trigger")).toHaveCSS(
    "background-color",
    "rgb(238, 239, 227)",
  );
  for (const card of await page.locator(".post-row").all()) {
    await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
  }
  await page.emulateMedia({ colorScheme: "light" });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme-preference",
    "system",
  );

  await toggleTheme(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByRole("button", { name: "搜索文章（Ctrl 或 Command 加 K）" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "关闭搜索" }).click();
  if (publishedPosts.length) {
    await page.locator(".post-title-link").first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      publishedPosts[0].title,
    );
  } else {
    await page.getByRole("link", { name: "关于流星", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("关于我");
  }
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await toggleTheme(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(errors).toEqual([]);
});

test("system changes override the current manual toggle", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await toggleTheme(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme-preference",
    "system",
  );
  await toggleTheme(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("theme toggle reveals the new mode from the button position", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const startViewTransition = Document.prototype.startViewTransition;
    if (!startViewTransition) return;
    Document.prototype.startViewTransition = function (callback) {
      document.documentElement.dataset.viewTransitionStarted = "true";
      return startViewTransition.call(this, callback);
    };
  });
  await page.goto("/");
  await toggleTheme(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute(
    "data-view-transition-started",
    "true",
  );
  expect(
    await page.locator("html").evaluate((root) => ({
      x: root.style.getPropertyValue("--theme-wipe-x"),
      y: root.style.getPropertyValue("--theme-wipe-y"),
      radius: root.style.getPropertyValue("--theme-wipe-radius"),
    })),
  ).toMatchObject({
    x: expect.stringMatching(/^\d+(\.\d+)?px$/),
    y: expect.stringMatching(/^\d+(\.\d+)?px$/),
    radius: expect.stringMatching(/^\d+(\.\d+)?px$/),
  });
});
