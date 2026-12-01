"use client";

import { ChartColumnBig, Layers } from "lucide-react";
import { useState } from "react";
import { BRAND_MARKS } from "@/lib/shared/brand-marks";
import { companyById } from "@/lib/shared/taxonomy";
import { sourceIcon, sourceName } from "@/lib/shared/publisher";
import type { Story } from "@/lib/shared/types";

function initials(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].length <= 4 && words[0] === words[0].toUpperCase() ? words[0].slice(0, 3) : words[0][0].toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** A neutral letter tile, used when no permitted logo is available. */
export function Monogram({ name, size = 36, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-[28%] border border-line bg-surface-2 font-semibold text-muted ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.36)) }}
      lang="en"
    >
      {initials(name)}
    </span>
  );
}

/**
 * Wordmarks far wider than tall, with their bounding box on the 24×24 grid. In a square tile at
 * the usual 56% they shrink to a smudge, so they are drawn across the tile instead — or, where even
 * that leaves letters under 5px tall, replaced by a monogram, which reads better.
 */
const WORDMARKS: Record<string, [x: number, y: number, w: number, h: number]> = {
  amd: [0, 9.14, 24, 5.73],
  intel: [0, 7.34, 24, 9.31],
  samsung: [0, 10.17, 24, 3.67],
  valve: [0, 8.58, 24, 6.84],
  sony: [0, 9.89, 24, 4.22],
  arm: [0, 8.34, 24, 7.32],
};
const WORDMARK_WIDTH = 0.8;

/** True when a wordmark would be too thin to read in a tile of this size. */
function wordmarkTooThin(key: string, size: number): boolean {
  const box = WORDMARKS[key];
  return !!box && (size * WORDMARK_WIDTH * box[3]) / box[2] < 5;
}

function MarkTile({ path, size, className = "", title, box }: { path: string; size: number; className?: string; title?: string; box?: [number, number, number, number] }) {
  const width = box ? size * WORDMARK_WIDTH : size * 0.56;
  const height = box ? (width * box[3]) / box[2] : width;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[28%] border border-line bg-surface-2 text-fg ${className}`}
      style={{ width: size, height: size }}
      title={title}
      aria-hidden
    >
      <svg viewBox={box ? box.join(" ") : "0 0 24 24"} style={{ width, height }} fill="currentColor">
        <path d={path} />
      </svg>
    </span>
  );
}

export function CompanyLogo({ id, size = 36, className = "" }: { id: string; size?: number; className?: string }) {
  const mark = BRAND_MARKS[id];
  const name = companyById(id)?.en ?? id;
  if (mark && !wordmarkTooThin(id, size)) return <MarkTile path={mark.path} size={size} box={WORDMARKS[id]} className={className} />;
  return <Monogram name={name} size={size} className={className} />;
}

/** Logo of a Data Radar platform; generic icons where the project offers no permitted mark. */
export function PlatformLogo({ sourceId, platform, size = 40 }: { sourceId: string; platform: string; size?: number }) {
  const key = sourceId.startsWith("github-") ? "p:github" : `p:${sourceId}`;
  // Platforms that are also tracked companies (Databricks, Snowflake) use the company mark.
  const mark = BRAND_MARKS[key] ?? BRAND_MARKS[sourceId];
  if (mark) return <MarkTile path={mark.path} size={size} />;
  const Icon = sourceId === "powerbi" ? ChartColumnBig : sourceId === "fabric" ? Layers : null;
  if (Icon) {
    return (
      <span className="inline-flex shrink-0 items-center justify-center rounded-[28%] border border-line bg-surface-2 text-fg" style={{ width: size, height: size }} aria-hidden>
        <Icon style={{ width: size * 0.5, height: size * 0.5 }} />
      </span>
    );
  }
  return <Monogram name={platform} size={size} />;
}

/**
 * The publisher's own site icon. A letter avatar is shown until the icon has loaded with a usable
 * size, and stays when it fails (403 pages, empty files, hanging requests) — never a blank tile.
 * Publishers whose favicon.ico is transparent or missing use the icon their site declares instead.
 */
export function SourceLogo({ source, size = 16 }: { source: Story["source"]; size?: number }) {
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  const icon = sourceIcon(source.homepage);
  const fallback = <Monogram name={sourceName(source.name, "en")} size={size} className="!rounded-[4px] !border-0" />;
  if (icon && "mark" in icon && BRAND_MARKS[icon.mark] && !wordmarkTooThin(icon.mark, size)) {
    return <MarkTile path={BRAND_MARKS[icon.mark].path} size={size} box={WORDMARKS[icon.mark]} className="!rounded-[4px] !border-0" />;
  }
  if (!icon || !("url" in icon) || state === "failed") return fallback;
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {state !== "ok" && <span className="absolute inset-0">{fallback}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element -- publisher-hosted site icons from many domains */}
      <img
        src={icon.url}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        onLoad={(e) => setState(e.currentTarget.naturalWidth >= 8 ? "ok" : "failed")}
        onError={() => setState("failed")}
        className={`rounded-[4px] object-contain transition-opacity ${state === "ok" ? "bg-white/90 opacity-100" : "opacity-0"}`}
        style={{ width: size, height: size }}
      />
    </span>
  );
}
