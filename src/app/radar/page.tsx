import type { Metadata } from "next";
import { Suspense } from "react";
import { RadarView } from "@/components/radar-view";
import { ListSkeleton } from "@/components/states";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/radar", "radar.title", "Releases, research and updates from PostgreSQL, Apache Spark, Kafka, Airflow, Microsoft Fabric, Power BI, Databricks, Snowflake and more.");

export default function RadarPage() {
  return (
    <>
      <DocumentTitle titleKey="radar.title" />
      <Suspense fallback={<ListSkeleton />}>
        <RadarView />
      </Suspense>
    </>
  );
}
