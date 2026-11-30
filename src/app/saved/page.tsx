import type { Metadata } from "next";
import { Suspense } from "react";
import { SavedView } from "@/components/saved-view";
import { ListSkeleton } from "@/components/states";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/saved", "nav.saved", "Articles you saved to read later.");

export default function SavedPage() {
  return (
    <>
      <DocumentTitle titleKey="nav.saved" />
      <Suspense fallback={<ListSkeleton />}>
        <SavedView />
      </Suspense>
    </>
  );
}
