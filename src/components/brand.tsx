"use client";

import Link from "next/link";
import { useUi } from "./providers";

/**
 * The TechPulse mark: a "T" whose crossbar carries a pulse line. One solid accent colour (no
 * gradient), with the pulse cut out in white.
 */
export function TechPulseMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path
        d="M4.2 4.5h23.6a1.6 1.6 0 0 1 1.3 2.6l-3.4 4.6a2.2 2.2 0 0 1-1.8.9h-4.6v13.3a1.6 1.6 0 0 1-.75 1.36l-4.1 2.55A1.6 1.6 0 0 1 12 28.45V12.6H7.6a2.2 2.2 0 0 1-1.8-.9L2.9 7.1a1.6 1.6 0 0 1 1.3-2.6Z"
        fill="var(--accent)"
      />
      <path d="M6.8 8.6h4.3l1.5-2.3 2.2 4.6 1.7-2.3h8.6" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The pulse line from the mark: the product's one signature detail. It is used only where
 * something is live (the update status in the header and the Data Radar), in that state's colour.
 */
export function PulseMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 10" className={`h-2.5 w-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M1 5h3.5L6 2l2.5 6L10 5h5" />
    </svg>
  );
}

/** Compact logo: the mark and the wordmark (the wordmark hides on the narrowest phones). */
export function Brand({ tagline = false, compact = false, onNavigate }: { tagline?: boolean; compact?: boolean; onNavigate?: () => void }) {
  const { t } = useUi();
  return (
    <Link href="/" onClick={onNavigate} className="flex min-h-11 min-w-11 items-center gap-2.5 rounded-lg" aria-label={t("app.name")}>
      <TechPulseMark className="size-7 shrink-0" />
      {!compact && (
        <span className="leading-tight max-[339px]:sr-only" aria-hidden>
          <span className="block font-sans text-[17px] font-medium text-fg" lang="en" dir="ltr">
            {t("app.name")}
          </span>
          {tagline && <span className="block text-xs text-subtle">{t("app.tagline")}</span>}
        </span>
      )}
    </Link>
  );
}
