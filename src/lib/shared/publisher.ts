import type { Lang } from "./types";

/**
 * Site icons for publishers whose `/favicon.ico` cannot be shown as-is. Each entry was checked on
 * 30 Nov 2026 against the icon the site itself declares in its <head>:
 * - techcrunch.com, github.blog and about.fb.com serve a fully transparent favicon.ico, which
 *   rendered as a blank tile;
 * - the others answer /favicon.ico with a 404 or an HTML page.
 * A `mark` uses the company's own mark (see brand-marks.ts) where the site's icon is unusable or
 * disproportionately large. If a listed URL stops working the logo falls back to a letter tile.
 */
export type SourceIcon = { url: string } | { mark: string };

const BY_HOST: Record<string, SourceIcon> = {
  "techcrunch.com": { url: "https://techcrunch.com/wp-content/uploads/2015/02/cropped-cropped-favicon-gradient.png?w=32" },
  "github.blog": { url: "https://github.blog/wp-content/uploads/2019/01/cropped-github-favicon-512.png?fit=32%2C32" },
  "about.fb.com": { mark: "meta" },
  "www.engadget.com": { url: "https://www.engadget.com/img/engadget-favicon.png" },
  "www.technologyreview.com": { url: "https://www.technologyreview.com/static/media/favicon.1cfcdb44759a0f93ddf5feb5405dd4cc.ico" },
  "www.databricks.com": { url: "https://www.databricks.com/en-website-assets/favicon-32x32.png" },
  "docs.getdbt.com": { url: "https://docs.getdbt.com/img/favicon.png" },
  "www.wamda.com": { url: "https://www.wamda.com/build/img/favicon.ico" },
  "blogs.microsoft.com": { url: "https://blogs.microsoft.com/wp-content/uploads/2017/08/favicon.jpg" },
  "nvidianews.nvidia.com": { mark: "nvidia" },
  "ir.amd.com": { url: "https://d1io3yog0oux5.cloudfront.net/_562d0b601ef51b8844e7ab8a844001d0/amd/files/theme/images/favicons/favicon-32x32.png" },
  "www.unrealengine.com": { mark: "epic" },
};

/** The icon to show for a publisher's homepage, or null when there is no homepage. */
export function sourceIcon(homepage: string | undefined): SourceIcon | null {
  if (!homepage) return null;
  try {
    const url = new URL(homepage);
    return BY_HOST[url.hostname] ?? { url: `${url.origin}/favicon.ico` };
  } catch {
    return null;
  }
}

const ARABIC = /[\u0600-\u06FF]/;

/**
 * A publisher's name in the reader's language. Arabic publishers are registered with both names,
 * "البوابة التقنية (AIT News)": the English interface shows "AIT News" and the Arabic one
 * "البوابة التقنية", rather than a mixed-direction string that reads backwards in either.
 * Names without both forms are returned unchanged.
 */
export function sourceName(name: string, lang: Lang): string {
  const m = /^(.+?)\s*\(([^()]+)\)\s*$/.exec(name);
  if (!m) return name;
  const [, outer, inner] = m;
  const outerArabic = ARABIC.test(outer);
  if (outerArabic === ARABIC.test(inner)) return name;
  return (lang === "ar") === outerArabic ? outer.trim() : inner.trim();
}
