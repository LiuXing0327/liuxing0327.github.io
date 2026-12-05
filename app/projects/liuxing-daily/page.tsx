import Image from "next/image";
import Link from "next/link";
import {Icon} from "@/components/icons";
import {ProjectArtwork} from "@/components/project-card";
import {assetPath} from "@/lib/site";
import {createPageMetadata} from "@/lib/metadata";
import {getLatestRelease} from "@/lib/github-release";

const repository = "LiuXing0327/LiuXingDaily";
const sourceUrl = `https://github.com/${repository}`;

export const metadata = createPageMetadata({
    title: "醒悟",
    description: "免费、开源、无广告的 Material 3 风格本地日记应用。",
    path: "/projects/liuxing-daily/",
    image: "/og-wake.png",
    imageAlt: "醒悟：免费、开源、无广告的 Android 本地日记应用",
});

export default async function WakeProjectPage() {
    const release = await getLatestRelease(repository, "app-release.apk");

    return (
        <main id="main-content" className="container project-detail interior-main">
            <Link href="/projects/" className="back-link">
                ← 返回作品
            </Link>
            <div className="page-heading">
                <span className="eyebrow">Android 应用</span>
                <h1>
                    醒悟
                </h1>
                <p>免费、开源、无广告的 Material 3 风格本地日记应用。</p>
            </div>
            <ProjectArtwork
                large
                title="醒悟"
                category="日记应用"
                technologies="Android · Material 3"
                status="维护中"
                iconSrc="/wake-app-icon.png"
                highlights={["多媒体日记", "本地备份", "WebDAV 备份"]}
            />
            <section
                className="project-screenshots"
                aria-labelledby="screenshots-title"
            >
                <h2 id="screenshots-title">应用界面</h2>
                <div className="project-screenshots-grid">
                    <figure>
                        <a
                            href={assetPath("/wake-screenshot-list.png")}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="查看日记列表原图（新窗口）"
                        >
                            <Image
                                src={assetPath("/wake-screenshot-list.webp")}
                                alt="醒悟按年份和月份分组的日记列表"
                                width={672}
                                height={1496}
                                sizes="(max-width: 640px) 45vw, 280px"
                                unoptimized
                            />
                        </a>
                        <figcaption>按年月浏览日记列表</figcaption>
                    </figure>
                    <figure>
                        <a
                            href={assetPath("/wake-screenshot-export.png")}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="查看数据导出原图（新窗口）"
                        >
                            <Image
                                src={assetPath("/wake-screenshot-export.webp")}
                                alt="醒悟日记导出为 JSON 或 TXT 的界面"
                                width={672}
                                height={1496}
                                sizes="(max-width: 640px) 45vw, 280px"
                                unoptimized
                            />
                        </a>
                        <figcaption>数据导出与备份入口</figcaption>
                    </figure>
                    <figure>
                        <a
                            href={assetPath("/wake-screenshot-settings.png")}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="查看设置页面原图（新窗口）"
                        >
                            <Image
                                src={assetPath("/wake-screenshot-settings.webp")}
                                alt="醒悟设置页面中的外观和备份选项"
                                width={672}
                                height={1496}
                                sizes="(max-width: 640px) 45vw, 280px"
                                unoptimized
                            />
                        </a>
                        <figcaption>设置与个性化选项</figcaption>
                    </figure>
                </div>
            </section>
            <div className="project-detail-grid">
                <div className="prose">
                    <h2>项目简介</h2>
                    <p>
                        醒悟是我在 2024 年开发的一款本地日记应用，
                        用来记录日常生活，留下一些当时的想法和感受。
                    </p>
                    <h2>主要功能</h2>
                    <ul>
                        <li>记录、编辑、查看和搜索日记。</li>
                        <li>支持图片、视频和音频日记。</li>
                        <li>支持本地备份与恢复，以及 WebDAV 备份与恢复。</li>
                        <li>可自定义应用外观。</li>
                    </ul>
                    <div className="project-actions">
                        <a className="button button-primary" href={release.downloadUrl ?? release.releaseUrl}>
                            {release.downloadUrl ? `下载 APK · ${release.version}` : "前往 GitHub 下载"}
                        </a>
                        <a
                            className="text-link"
                            href={sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            查看 GitHub 源码
                            <Icon name="github" size={17}/>
                            <Icon name="arrowUpRight" size={15}/>
                        </a>
                    </div>
                </div>
                <aside className="project-facts">
                    <h2>项目档案</h2>
                    <dl>
                        <dt>类型</dt>
                        <dd>Android 日记应用</dd>
                        <dt>设计</dt>
                        <dd>Material 3</dd>
                        <dt>授权</dt>
                        <dd>Apache-2.0</dd>
                        <dt>版本</dt>
                        <dd>{release.version ?? "见 GitHub 发布页"}</dd>
                        <dt>状态</dt>
                        <dd>维护中</dd>
                    </dl>
                </aside>
            </div>
        </main>
    );
}
