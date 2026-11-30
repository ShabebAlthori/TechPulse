import type { Metadata } from "next";
import { Suspense } from "react";
import { DocumentTitle } from "@/components/document-title";
import { FeedPage } from "@/components/feed-page";
import { ListSkeleton } from "@/components/states";
import { translate } from "@/lib/shared/i18n";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/technology", "page.tech.title", translate("en", "page.tech.subtitle"));

export default function TechnologyPage() {
  return (
    <>
      <DocumentTitle titleKey="page.tech.title" />
      <Suspense fallback={<ListSkeleton />}>
        <FeedPage
          titleKey="page.tech.title"
          subtitleKey="page.tech.subtitle"
          feed={{ section: "tech", defaultSort: "importance", defaultRange: "3d", priorityChips: true, showCompanyFilter: true }}
        />
      </Suspense>
    </>
  );
}
