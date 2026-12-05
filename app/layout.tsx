import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageEntrance } from "@/components/page-entrance";
import { getAllPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/metadata";
import { absoluteUrl, assetPath, site } from "@/lib/site";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";
import "./responsive.css";
import "./theme.css";
import "./subscription.css";

export const metadata: Metadata = {
  ...createPageMetadata(),
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.author, url: site.github }],
  icons: { icon: assetPath("/meteor.svg"), apple: assetPath("/meteor.svg") },
  alternates: { types: { "application/rss+xml": absoluteUrl("/feed.xml") } },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body id="top">
        <a href="#main-content" className="skip-link">
          跳到正文
        </a>
        <PageEntrance />
        <Header posts={getAllPosts()} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
