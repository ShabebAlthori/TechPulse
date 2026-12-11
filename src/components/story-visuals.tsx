"use client";

import { Bookmark, Bot, BrainCircuit, BriefcaseBusiness, ChartColumn, CodeXml, Gamepad2, ShieldCheck, Star, TreePalm } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import useSWR, { mutate } from "swr";
import { saveStory } from "@/lib/client/actions";
import { PRIORITY_IDS, SECTIONS, shortCategoryLabel, storyCategory } from "@/lib/shared/taxonomy";
import { cleanImageUrl } from "@/lib/shared/image-url";
import type { Lang, Prefs, Story } from "@/lib/shared/types";
import { useUi } from "./providers";

export const CATEGORY_ICONS: Record<string, typeof Star> = {
  all: Star,
  data: ChartColumn,
  ai: BrainCircuit,
  business: BriefcaseBusiness,
  dev: CodeXml,
  security: ShieldCheck,
  "hardware-gaming": Gamepad2,
  saudi: TreePalm,
  robotics: Bot,
};

/**
 * Each category has one identifying colour, used only as a small mark next to its name (and to
 * tint the artwork of stories without a photo) — never as a filled badge.
 */
const CATEGORY_TINTS: Record<string, { mark: string }> = {
  data: { mark: "#8b72ff" },
  ai: { mark: "#65a6ff" },
  business: { mark: "#e3a857" },
  dev: { mark: "#45c2b1" },
  security: { mark: "#f2777a" },
  "hardware-gaming": { mark: "#e07bc4" },
  saudi: { mark: "#56d6a0" },
  robotics: { mark: "#4fc3e8" },
  other: { mark: "#9298a8" },
};

export function categoryTint(id: string | undefined) {
  return CATEGORY_TINTS[id ?? "other"] ?? CATEGORY_TINTS.other;
}

/** The story's category in the reader's priority order. */
export function useStoryCategory(story: Story): string | undefined {
  const { data: prefs } = useSWR<Prefs>("/api/settings");
  return storyCategory(story.categories, prefs?.categoryOrder ?? PRIORITY_IDS, story.primaryCategory);
}

/** The story's section ("Technology", "Gaming"): the label for stories no category fits. */
export function storySectionLabel(story: Story, lang: Lang): string | undefined {
  const section = SECTIONS.find((s) => story.sections.includes(s.id) && s.id !== "business") ?? SECTIONS.find((s) => story.sections.includes(s.id));
  return section?.[lang];
}

/**
 * Category label: a small colour mark and the name. `fallback` (usually the story's section) is
 * shown with a neutral mark when no category fits, so every story carries a label.
 * `tone="onImage"` for use over photos.
 */
export function CategoryBadge({ id, fallback, className = "", tone = "default" }: { id: string | undefined; fallback?: string; className?: string; tone?: "default" | "onImage" }) {
  const { lang } = useUi();
  const categoryText = id ? shortCategoryLabel(id)?.[lang] : undefined;
  const label = categoryText ?? fallback;
  if (!label) return null;
  const tones = tone === "onImage" ? "rounded-md bg-black/60 px-2 py-0.5 text-white" : "text-muted";
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${tones} ${className}`}>
      <span className="size-1.5 shrink-0 rounded-full" style={{ background: categoryTint(categoryText ? id : undefined).mark }} aria-hidden />
      {label}
    </span>
  );
}

// Photos that failed to load in this session. Layouts then drop the photo slot and use their
// text-only form, instead of showing an empty box or placeholder art.
const failedImages = new Set<string>();
const failedListeners = new Set<() => void>();
function markImageFailed(url: string) {
  if (failedImages.has(url)) return;
  failedImages.add(url);
  for (const listener of failedListeners) listener();
}
function subscribeFailed(listener: () => void) {
  failedListeners.add(listener);
  return () => {
    failedListeners.delete(listener);
  };
}

/** Whether the story's photo is shown: images are on, it has one, and it has not failed to load. */
export function useShowImage(story: Story): boolean {
  const { data: prefs } = useSWR<Prefs>("/api/settings");
  const src = cleanImageUrl(story.imageUrl);
  const failed = useSyncExternalStore(
    subscribeFailed,
    () => !!src && failedImages.has(src),
    () => false,
  );
  return (prefs?.showImages ?? true) && !!src && !failed;
}

/**
 * Publisher image (hotlinked, no referrer). Article photos get the headline as `alt` (in its own
 * language). Nothing is drawn when there is no photo; a photo that fails to load is reported so
 * the surrounding layout switches to its text-only form.
 */
export function StoryImage({
  story,
  className = "",
  eager = false,
  alt = "",
  altLang,
}: {
  story: Story;
  className?: string;
  eager?: boolean;
  alt?: string;
  altLang?: Lang;
}) {
  const show = useShowImage(story);
  const src = cleanImageUrl(story.imageUrl);
  if (!show || !src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- publisher-hosted images from many domains
    <img
      src={src}
      alt={alt}
      lang={alt ? altLang : undefined}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => markImageFailed(src)}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Shown when a headline or summary is not available in the reader's language yet, so the
 * other language is never shown silently. `tone="onImage"` for use over photos.
 */
export function OriginalLangTag({ langs, tone = "default", className = "" }: { langs: (Lang | null | undefined)[]; tone?: "default" | "onImage"; className?: string }) {
  const { t, lang } = useUi();
  if (!langs.some((l) => l && l !== lang)) return null;
  const tones = tone === "onImage" ? "border-white/25 bg-black/60 text-white/90" : "border-line text-subtle";
  return (
    <span title={t("card.originalLangHint")} className={`inline-flex shrink-0 items-center whitespace-nowrap rounded border px-1.5 py-px text-[11px] font-medium leading-4 ${tones} ${className}`}>
      {t("card.originalLang")}
    </span>
  );
}

/** Bookmark toggle that stays in sync with fresh data. */
export function BookmarkButton({ story, className = "", tone = "default" }: { story: Story; className?: string; tone?: "default" | "onImage" }) {
  const { t } = useUi();
  const [saved, setSaved] = useState(story.saved);
  const [savedFor, setSavedFor] = useState(story.saved);
  if (savedFor !== story.saved) {
    setSavedFor(story.saved);
    setSaved(story.saved);
  }
  async function toggle() {
    const next = !saved;
    setSaved(next);
    const ok = await saveStory(story, next);
    if (!ok) setSaved(!next);
    await mutate((key) => typeof key === "string" && (key.includes("saved=1") || key.startsWith("/api/dashboard")));
  }
  const tones =
    tone === "onImage"
      ? "bg-black/55 text-white hover:bg-black/70"
      : saved
        ? "text-accent hover:bg-surface-2"
        : "text-subtle hover:bg-surface-2 hover:text-fg";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? t("card.saved") : t("card.save")}
      title={saved ? t("card.saved") : t("card.save")}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors ${tones} ${className}`}
    >
      <Bookmark className={`size-[18px] ${saved ? "fill-current" : ""}`} aria-hidden />
    </button>
  );
}
