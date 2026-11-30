"use client";

import { House, Search } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useDocumentTitle } from "./document-title";
import { useUi } from "./providers";

const noSubscribe = () => () => {};

/** The address that was not found (read in the browser; empty while rendering on the server). */
function currentPath(): string {
  try {
    return decodeURI(window.location.pathname);
  } catch {
    return window.location.pathname;
  }
}

/** 404 inside the site layout: same header, theme and language as every other page. */
export function NotFoundView() {
  const { t } = useUi();
  useDocumentTitle(t("notFound.title"));
  const path = useSyncExternalStore(noSubscribe, currentPath, () => "");
  return (
    <section aria-labelledby="not-found-title" className="mx-auto flex max-w-xl flex-col items-center py-14 text-center sm:py-24">
      <p className="eyebrow">{t("notFound.eyebrow")}</p>
      <h1 id="not-found-title" className="mt-3 text-[32px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[44px]">
        {t("notFound.title")}
      </h1>
      <p className="mt-3 max-w-md text-[15px] text-muted sm:text-base">{t("notFound.body")}</p>
      {path && (
        <p className="mt-5 max-w-full truncate rounded-md border border-line px-2.5 py-1 font-mono text-xs text-subtle" dir="ltr">
          {path}
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-fg px-4 text-sm font-medium text-bg transition-opacity hover:opacity-90">
          <House className="size-4" aria-hidden />
          {t("notFound.home")}
        </Link>
        <Link href="/search" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-medium text-fg transition-colors hover:bg-surface-2">
          <Search className="size-4" aria-hidden />
          {t("notFound.search")}
        </Link>
      </div>
    </section>
  );
}
