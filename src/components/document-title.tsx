"use client";

import { useEffect } from "react";
import type { I18nKey } from "@/lib/shared/i18n";
import { pageTitle } from "@/lib/shared/site";
import { useUi } from "./providers";

/**
 * Keeps the browser tab at "<name> · TechPulse" in the reader's language. The HTML carries the
 * English title from the page metadata (the static site is the same for every reader), and
 * Next.js writes that title again on client-side navigation, so ours is re-applied after it.
 */
export function useDocumentTitle(name: string | null | undefined) {
  useEffect(() => {
    const full = pageTitle(name);
    const apply = () => {
      if (document.title !== full) document.title = full;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [name]);
}

/** Drop-in for server pages: a translated title from an i18n key or an { en, ar } name. */
export function DocumentTitle({ titleKey, name }: { titleKey?: I18nKey; name?: { en: string; ar: string } }) {
  const { t, lang } = useUi();
  useDocumentTitle(name ? name[lang] : titleKey ? t(titleKey) : null);
  return null;
}
