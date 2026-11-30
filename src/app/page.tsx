import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard-view";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/", "nav.dashboard", undefined, "TechPulse — your technology intelligence briefing");

export default function HomePage() {
  return (
    <>
      <DocumentTitle titleKey="nav.dashboard" />
      <Suspense fallback={<div className="skeleton h-[392px] rounded-2xl" aria-busy="true" />}>
        <DashboardView />
      </Suspense>
    </>
  );
}
