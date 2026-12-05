import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";

type PageMetadataOptions = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
};

// Next.js replaces nested metadata objects rather than deeply merging them.
// Each page supplies a complete set of canonical, RSS and social fields.
export function createPageMetadata({
  title,
  description = site.description,
  path = "/",
  image = "/og-default.png",
  imageAlt = site.name,
  publishedTime,
}: PageMetadataOptions = {}): Metadata {
  const socialTitle = title
    ? title + " · " + site.name
    : site.name;
  const images = [
    {
      url: absoluteUrl(image),
      width: 1200,
      height: 630,
      alt: imageAlt,
    },
  ];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: absoluteUrl(path),
      types: { "application/rss+xml": absoluteUrl("/feed.xml") },
    },
    openGraph: {
      title: socialTitle,
      description,
      siteName: site.name,
      locale: "zh_CN",
      url: absoluteUrl(path),
      images,
      ...(publishedTime
        ? { type: "article", publishedTime, authors: [site.author] }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images,
    },
  };
}
