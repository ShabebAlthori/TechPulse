"use client";

import { useEffect, useState, type CSSProperties } from "react";

const FADE = 28;

/**
 * A horizontal scroller's edges fade where more items are hidden (phones), and the current item is
 * scrolled into view — so a category at the far end still shows as selected. Returns a callback
 * ref for the scrolling element and the style that draws the fades.
 */
export function useScrollerEdges(dep: string, selector = '[aria-current="page"]'): [(el: HTMLDivElement | null) => void, CSSProperties | undefined] {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      // scrollLeft runs 0 → max in LTR and 0 → -max in RTL; the start is on the right in RTL.
      const fromStart = Math.abs(el.scrollLeft);
      const rtl = getComputedStyle(el).direction === "rtl";
      const start = max > 1 && fromStart > 1;
      const end = max > 1 && fromStart < max - 1;
      const next = rtl ? { left: end, right: start } : { left: start, right: end };
      setEdges((prev) => (prev.left === next.left && prev.right === next.right ? prev : next));
    };
    const active = el.querySelector<HTMLElement>(selector);
    if (active) {
      const a = active.getBoundingClientRect();
      const c = el.getBoundingClientRect();
      if (a.left < c.left || a.right > c.right) el.scrollBy({ left: a.left - c.left - (c.width - a.width) / 2 });
    }
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [el, dep, selector]);

  const mask = `linear-gradient(to right, transparent 0, #000 ${edges.left ? FADE : 0}px, #000 calc(100% - ${edges.right ? FADE : 0}px), transparent 100%)`;
  return [setEl, edges.left || edges.right ? { maskImage: mask, WebkitMaskImage: mask } : undefined];
}
