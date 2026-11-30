import type { Metadata } from "next";
import { Suspense } from "react";
import { CompaniesView } from "@/components/companies-view";
import { ListSkeleton } from "@/components/states";
import { keyedPageMetadata } from "@/lib/shared/seo";

// The tab title is set by CompaniesView ("Company Watch", or the selected company's name).
export const metadata: Metadata = keyedPageMetadata(
  "/companies",
  "watch.title",
  "What Microsoft, Google, NVIDIA, Apple, Amazon, OpenAI, Databricks and the other tracked companies announced recently — news activity, not market data.",
);

export default function CompaniesPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <CompaniesView />
    </Suspense>
  );
}
