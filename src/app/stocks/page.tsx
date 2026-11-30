import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/states";
import { StocksView } from "@/components/stocks";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/stocks", "page.stocks.title", "Delayed share prices of the technology companies you follow.");

export default function StocksPage() {
  return (
    <>
      <DocumentTitle titleKey="page.stocks.title" />
      <Suspense fallback={<ListSkeleton rows={3} />}>
        <StocksView />
      </Suspense>
    </>
  );
}
