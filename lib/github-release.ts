type ReleaseInfo = {
  version: string | null;
  downloadUrl: string | null;
  releaseUrl: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function getLatestRelease(
  repository: string,
  assetName: string,
  fetcher: typeof fetch = fetch,
): Promise<ReleaseInfo> {
  const releasesUrl = `https://github.com/${repository}/releases`;
  const fallback: ReleaseInfo = {
    version: null,
    downloadUrl: null,
    releaseUrl: `${releasesUrl}/latest`,
  };

  try {
    const response = await fetcher(
      `https://api.github.com/repos/${repository}/releases/latest`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "lx0327-blog",
        },
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const release: unknown = await response.json();
    if (!isRecord(release) || typeof release.tag_name !== "string") {
      throw new Error("GitHub release has no version tag");
    }

    const version = release.tag_name.trim().replace(/^v/i, "");
    if (!version) throw new Error("GitHub release has an empty version tag");

    const releaseUrl =
      typeof release.html_url === "string" &&
      release.html_url.startsWith(`${releasesUrl}/tag/`)
        ? release.html_url
        : fallback.releaseUrl;
    const assets: unknown[] = Array.isArray(release.assets) ? release.assets : [];
    const apk = assets.find(
      (asset): asset is Record<string, unknown> =>
        isRecord(asset) &&
        asset.name === assetName &&
        typeof asset.browser_download_url === "string" &&
        asset.browser_download_url.startsWith(`${releasesUrl}/download/`),
    );

    return {
      version,
      downloadUrl: apk ? (apk.browser_download_url as string) : null,
      releaseUrl,
    };
  } catch (error) {
    console.warn(
      "获取 GitHub 最新版本失败，改用发布页：",
      error instanceof Error ? error.message : String(error),
    );
    return fallback;
  }
}
