import type { Metadata } from "next";
import { SITE } from "@/lib/utils";

/** Rendered by src/app/opengraph-image.tsx. A page that sets its own openGraph does not inherit that file, so name it here. */
const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE.name}: ${SITE.tagline}` };

/** Title, canonical URL, and sharing tags for one page, so none fall back to the homepage's. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  /** Omit on the homepage to use the site name and tagline. */
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const shareTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} - ${SITE.tagline}`;
  return {
    title: { absolute: shareTitle },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE.name, title: shareTitle, description, url: path, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [SHARE_IMAGE] },
  };
}
