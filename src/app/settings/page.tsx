import type { Metadata } from "next";
import { SettingsView } from "@/components/settings-view";
import { DocumentTitle } from "@/components/document-title";
import { keyedPageMetadata } from "@/lib/shared/seo";

export const metadata: Metadata = keyedPageMetadata("/settings", "page.settings.title", "Choose your categories, companies, language and theme.");

export default function SettingsPage() {
  return (
    <>
      <DocumentTitle titleKey="page.settings.title" />
      <SettingsView />
    </>
  );
}
