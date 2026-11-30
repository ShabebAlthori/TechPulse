// Page metadata for the browser tab, link previews (Open Graph / Twitter cards) and canonical URLs.
// Evaluated when pages are built (static site) or rendered (server). Link previews are always in
// English: crawlers have no language cookie. The tab title follows the reader's language in the
// browser (see components/document-title.tsx).
import type { Metadata } from "next";
import { translate, type I18nKey } from "./i18n";
import { pageTitle, SITE_NAME } from "./site";

const STATIC = process.env.NEXT_PUBLIC_STATIC === "1";
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

function normalizeSiteUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    // URL() also lower-cases the host (GitHub user names may be mixed case).
    return `${u.origin}${u.pathname}`.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

/**
 * Public address of the site root, base path included, e.g.
 * https://shabebalthori.github.io/news-dashboard. Set by the workflow (SITE_URL); builds without
 * it (local tests) use localhost.
 */
export const SITE_URL = normalizeSiteUrl(process.env.SITE_URL) ?? `http://localhost:3000${BASE_PATH}`;

/** Absolute URL of a page, in the form the site serves it ("/search" → …/news-dashboard/search/). */
export function absoluteUrl(path: string): string {
  const trimmed = path.replace(/\/+$/, "");
  if (!trimmed) return `${SITE_URL}/`;
  return `${SITE_URL}${trimmed}${STATIC ? "/" : ""}`;
}

export const DEFAULT_DESCRIPTION =
  "A bilingual (Arabic/English) technology intelligence briefing: the day's tech, data and gaming news, ranked by importance, de-duplicated and summarized.";

/** The default 1200×630 share image (public/og-image.png). */
export const SHARE_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "TechPulse — the day's tech, data and gaming news, ranked, de-duplicated and summarized.",
};

/** Defaults for the root layout (pages override them with pageMetadata). */
export const siteMetadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: SITE_NAME,
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  // A personal site: kept out of search engines. Link previews are not affected.
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_NAME, description: DEFAULT_DESCRIPTION, locale: "en_US", alternateLocale: ["ar_SA"], images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: DEFAULT_DESCRIPTION, images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }] },
};

/**
 * Title, description, canonical URL, Open Graph and Twitter card of one page. `title` is the page
 * name ("Search"); the tab shows "Search · TechPulse". `shareTitle` replaces it in link previews.
 */
export function pageMetadata({ path, title, description = DEFAULT_DESCRIPTION, shareTitle }: { path: string; title: string; description?: string; shareTitle?: string }): Metadata {
  const fullTitle = pageTitle(title);
  const url = absoluteUrl(path);
  const share = shareTitle ?? fullTitle;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: SITE_NAME, title: share, description, url, locale: "en_US", alternateLocale: ["ar_SA"], images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: share, description, images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }] },
  };
}

/** pageMetadata with the page name taken from an i18n key (the same key translates the tab title). */
export function keyedPageMetadata(path: string, titleKey: I18nKey, description?: string, shareTitle?: string): Metadata {
  return pageMetadata({ path, title: translate("en", titleKey), description, shareTitle });
}
