import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryView } from "@/components/category-view";
import { DocumentTitle } from "@/components/document-title";
import { ListSkeleton } from "@/components/states";
import { pageMetadata } from "@/lib/shared/seo";
import { CATEGORY_ABOUT, categoryLabel, PRIORITY_IDS } from "@/lib/shared/taxonomy";

// One editorial page per priority category, prerendered for the static web edition.
export const dynamicParams = false;

export function generateStaticParams() {
  return PRIORITY_IDS.map((id) => ({ id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const label = categoryLabel(id);
  if (!PRIORITY_IDS.includes(id) || !label) return {};
  return pageMetadata({ path: `/category/${id}`, title: label.en, description: CATEGORY_ABOUT[id]?.en });
}

export default async function CategoryPage({ params }: Props) {
  const { id } = await params;
  const label = categoryLabel(id);
  if (!PRIORITY_IDS.includes(id) || !label) notFound();
  return (
    <>
      <DocumentTitle name={{ en: label.en, ar: label.ar }} />
      <Suspense fallback={<ListSkeleton />}>
        <CategoryView id={id} />
      </Suspense>
    </>
  );
}
