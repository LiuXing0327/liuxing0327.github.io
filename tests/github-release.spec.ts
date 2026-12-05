import { expect, test } from "@playwright/test";
import { getLatestRelease } from "../lib/github-release";

const repository = "example/diary";
const releasesUrl = `https://github.com/${repository}/releases`;
const fallback = {
  version: null,
  downloadUrl: null,
  releaseUrl: `${releasesUrl}/latest`,
};

test("release version and download come from the same API response", async () => {
  const downloadUrl = `${releasesUrl}/download/android-build-42/app-release.apk`;
  const fetcher: typeof fetch = async (input, init) => {
    expect(input).toBe(
      `https://api.github.com/repos/${repository}/releases/latest`,
    );
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    return Response.json({
      tag_name: "V9.8.7",
      name: "A release title is not the version",
      html_url: `${releasesUrl}/tag/V9.8.7`,
      assets: [
        { name: "checksums.txt", browser_download_url: "ignored" },
        { name: "app-release.apk", browser_download_url: downloadUrl },
      ],
    });
  };

  expect(await getLatestRelease(repository, "app-release.apk", fetcher)).toEqual({
    version: "9.8.7",
    downloadUrl,
    releaseUrl: `${releasesUrl}/tag/V9.8.7`,
  });
});

test("a release without the requested APK links to its release page", async () => {
  const fetcher: typeof fetch = async () =>
    Response.json({
      tag_name: "v9.8.8",
      html_url: `${releasesUrl}/tag/v9.8.8`,
      assets: [
        {
          name: "debug.apk",
          browser_download_url: `${releasesUrl}/download/v9.8.8/debug.apk`,
        },
      ],
    });

  expect(await getLatestRelease(repository, "app-release.apk", fetcher)).toEqual({
    version: "9.8.8",
    downloadUrl: null,
    releaseUrl: `${releasesUrl}/tag/v9.8.8`,
  });
});

test("rate limits and a missing release never invent a version or APK", async () => {
  for (const status of [403, 404, 500]) {
    const fetcher: typeof fetch = async () => new Response(null, { status });
    expect(
      await getLatestRelease(repository, "app-release.apk", fetcher),
    ).toEqual(fallback);
  }
});

test("invalid release data falls back to GitHub", async () => {
  for (const payload of [null, {}, { tag_name: "V" }, { tag_name: 42 }]) {
    const fetcher: typeof fetch = async () => Response.json(payload);
    expect(
      await getLatestRelease(repository, "app-release.apk", fetcher),
    ).toEqual(fallback);
  }
  const htmlResponse: typeof fetch = async () => new Response("<html></html>");
  expect(
    await getLatestRelease(repository, "app-release.apk", htmlResponse),
  ).toEqual(fallback);
});

test("untrusted or missing asset URLs use the release page", async () => {
  for (const assets of [
    null,
    [{ name: "app-release.apk" }],
    [{ name: "app-release.apk", browser_download_url: "javascript:void(0)" }],
  ]) {
    const fetcher: typeof fetch = async () =>
      Response.json({ tag_name: "9.8.9", html_url: "https://example.com", assets });
    expect(
      await getLatestRelease(repository, "app-release.apk", fetcher),
    ).toEqual({ ...fallback, version: "9.8.9" });
  }
});

test("network errors and timeouts preserve the GitHub download fallback", async () => {
  for (const error of [
    new TypeError("fetch failed"),
    new DOMException("Request timed out", "TimeoutError"),
  ]) {
    const fetcher: typeof fetch = async () => {
      throw error;
    };
    expect(
      await getLatestRelease(repository, "app-release.apk", fetcher),
    ).toEqual(fallback);
  }
});
