import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportView } from "@/components/report-view";
import { ListSkeleton } from "@/components/states";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/report", "report.title", "A weekly roundup of the most important technology and data news, published every Sunday.");

export default function ReportPage() {
  return (
    <>
      <DocumentTitle titleKey="report.title" />
      <Suspense fallback={<ListSkeleton />}>
        <ReportView />
      </Suspense>
    </>
  );
}
