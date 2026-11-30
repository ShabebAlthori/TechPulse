import type { Metadata } from "next";
import { Suspense } from "react";
import { DocumentTitle } from "@/components/document-title";
import { FeedPage } from "@/components/feed-page";
import { ListSkeleton } from "@/components/states";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/latest", "page.latest.title", "The newest technology, data and gaming stories, with your top categories brought forward.");

export default function LatestPage() {
  return (
    <>
      <DocumentTitle titleKey="page.latest.title" />
      <Suspense fallback={<ListSkeleton />}>
        <FeedPage
          titleKey="page.latest.title"
          subtitleKey="page.latest.subtitle"
          feed={{ section: "all", defaultSort: "newest", defaultRange: "3d", priorityChips: true, showCompanyFilter: true }}
        />
      </Suspense>
    </>
  );
}
