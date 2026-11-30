import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/search-view";
import { ListSkeleton } from "@/components/states";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/search", "page.search.title", "Search technology, data and gaming news in English or Arabic.");

export default function SearchPage() {
  return (
    <>
      <DocumentTitle titleKey="page.search.title" />
      <Suspense fallback={<ListSkeleton />}>
        <SearchView />
      </Suspense>
    </>
  );
}
