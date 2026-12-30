"use client";

import { useEffect } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Draws everything marked `data-ink` as it scrolls into view, and undraws it on the way back; `data-ink="strip"` rolls out paper behind words. Also holds the grain every stroke is painted with. */
export function ChalkInk() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return; // The drawings stay as they are: complete.
    const media = matchMedia("(prefers-reduced-motion: reduce)"); let raf = 0; let live = true;
    const items = [...document.querySelectorAll<HTMLElement | SVGSVGElement>("[data-ink]")].map((el) => ({ el, strip: el.dataset.ink === "strip", near: false, at: 0, last: -1, strokes: null as { path: SVGPathElement; length: number; from: number; share: number }[] | null }));
    /** Each stroke gets time by the square root of its length, so small marks are quick but never instant. */
    function measure(el: Element) {
      const paths = [...el.querySelectorAll<SVGPathElement>("g path")].map((path) => { const length = path.getTotalLength(); path.style.strokeDasharray = `${length} ${length + 20}`; return { path, length, time: Math.sqrt(length) }; });
      const total = paths.reduce((sum, { time }) => sum + time, 0) || 1; let at = 0;
      return paths.map(({ path, length, time }) => { const from = at / total * .9; at += time; return { path, length, from, share: time / total * .9 + .1 }; });
    }
    function draw() {
      raf = 0; if (!live) return; let more = false;
      for (const item of items) {
        if (!item.near) continue;
        const box = item.el.getBoundingClientRect(); let done = media.matches ? 1 : clamp((innerHeight * .92 - box.top) / (innerHeight * (item.strip ? .3 : .4) + Math.min(box.height, innerHeight) * .45));
        // Paper has weight: a strip follows the scroll a moment later instead of being tied to it.
        if (item.strip && !media.matches) { const gap = done - item.at; item.at = Math.abs(gap) < .002 ? done : item.at + gap * .2; more ||= item.at !== done; done = item.at; }
        if (done === item.last) continue; item.last = done;
        if (item.el.tagName !== "svg") { item.el.style.setProperty("--drawn", String(done)); continue; }
        for (const { path, length, from, share } of item.strokes ??= measure(item.el)) { const k = clamp((done - from) / share); path.style.visibility = k > 0 ? "visible" : "hidden"; path.style.strokeDashoffset = String(length * (1 - k)); }
      }
      if (more) ask();
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const watch = new IntersectionObserver((entries) => { for (const entry of entries) { const item = items.find(({ el }) => el === entry.target); if (item) item.near = entry.isIntersecting; } ask(); }, { rootMargin: "30% 0px" });
    items.forEach(({ el }) => watch.observe(el)); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); media.addEventListener("change", ask);
    return () => { live = false; cancelAnimationFrame(raf); watch.disconnect(); removeEventListener("scroll", ask); removeEventListener("resize", ask); media.removeEventListener("change", ask); };
  }, []);
  return <svg className="chalk-grain" width="0" height="0" aria-hidden="true"><defs><pattern id="chalk-grain" width="192" height="192" patternUnits="userSpaceOnUse"><image href="/assets/textures/chalk.webp" width="192" height="192" /></pattern></defs></svg>;
}
