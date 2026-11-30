import type { Metadata } from "next";
import { NotFoundView } from "@/components/not-found-view";
import { translate } from "@/lib/shared/i18n";
import { pageTitle } from "@/lib/shared/site";

// The site's own 404 (static export: out/404.html, which GitHub Pages serves for unknown paths).
// It renders inside the root layout, so it has the header, the reader's theme and language.
export const metadata: Metadata = { title: pageTitle(translate("en", "notFound.title")) };

export default function NotFound() {
  return <NotFoundView />;
}
