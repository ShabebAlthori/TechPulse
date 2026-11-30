import type { Metadata } from "next";
import { Suspense } from "react";
import { DocumentTitle } from "@/components/document-title";
import { FeedPage } from "@/components/feed-page";
import { ListSkeleton } from "@/components/states";
import { translate } from "@/lib/shared/i18n";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/gaming", "page.gaming.title", translate("en", "page.gaming.subtitle"));

export default function GamingPage() {
  return (
    <>
      <DocumentTitle titleKey="page.gaming.title" />
      <Suspense fallback={<ListSkeleton />}>
        <FeedPage
          titleKey="page.gaming.title"
          subtitleKey="page.gaming.subtitle"
          feed={{ section: "gaming", defaultSort: "importance", defaultRange: "3d", categorySections: ["gaming"], showCompanyFilter: true }}
        />
      </Suspense>
    </>
  );
}
