import { test, expect } from "@playwright/test";

test("RSS explains subscriptions, copies a public URL and restores focus", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "RSS 订阅", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "订阅新文章" });
  await expect(dialog).toBeVisible();
  const input = dialog.getByLabel("订阅地址", { exact: true });
  const feedUrl = await input.inputValue();
  expect(feedUrl).toBe("https://liuxing0327.github.io/feed.xml");
  await dialog
    .getByRole("button", { name: "复制订阅地址", exact: true })
    .click();
  await expect(dialog.getByRole("status")).toContainText("订阅地址已复制");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    feedUrl,
  );
  await expect(
    dialog.getByRole("link", { name: "查看 XML 源文件" }),
  ).toHaveAttribute("href", "/feed.xml");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog.getByRole("status")).toBeEmpty();
  await dialog.getByRole("button", { name: "关闭订阅说明" }).click();
  await expect(trigger).toBeFocused();
});

test("RSS offers manual copying when clipboard access is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("button", { name: "RSS 订阅", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "订阅新文章" });
  await dialog
    .getByRole("button", { name: "复制订阅地址", exact: true })
    .click();
  await expect(dialog.getByRole("status")).toContainText("请手动复制");
  const input = dialog.getByLabel("订阅地址", { exact: true });
  await expect(input).toBeFocused();
  expect(
    await input.evaluate(
      (node: HTMLInputElement) =>
        node.selectionStart === 0 && node.selectionEnd === node.value.length,
    ),
  ).toBe(true);
  expect(
    await dialog.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      return (
        bounds.left >= 0 &&
        bounds.right <= innerWidth &&
        bounds.top >= 0 &&
        bounds.bottom <= innerHeight
      );
    }),
  ).toBe(true);
  await page.keyboard.press("Escape");
});

test("project screenshots use small previews with original image links", async ({
  page,
  request,
}) => {
  await page.goto("/projects/liuxing-daily/");
  const previews = page.locator(".project-screenshots-grid img");
  await expect(previews).toHaveCount(3);
  for (const preview of await previews.all()) {
    const src = await preview.getAttribute("src");
    expect(src).toMatch(/\.webp$/);
    const response = await request.get(src!);
    expect(response.ok()).toBe(true);
    expect((await response.body()).byteLength).toBeLessThan(250_000);
    await expect(preview.locator("..")).toHaveAttribute("href", /\.png$/);
  }
});
