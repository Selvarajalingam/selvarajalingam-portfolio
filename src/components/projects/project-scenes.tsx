"use client";

import { useEffect } from "react";
import { loadFrames } from "@/lib/frames";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => t * t * (3 - 2 * t);
/** How much of the movement an object makes by itself when the page opens. The scroll does the rest. */
const HELLO = .22;

/** Moves the object on a project page and brings in the next project. Without motion the finished pictures stay. */
export function ProjectScenes({ slug }: { slug: string }) {
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)"); let stop = () => {};
    const start = () => { stop(); stop = media.matches ? () => {} : play(); };
    start(); media.addEventListener("change", start);
    return () => { media.removeEventListener("change", start); stop(); };
  }, [slug]);
  return null;
}

function play() {
  const prop = document.querySelector<HTMLElement>("[data-scene]"); const canvas = prop?.querySelector("canvas"); const scene = prop?.closest<HTMLElement>(".case-scene"); const next = document.querySelector<HTMLElement>(".next-up");
  let live = true; let raf = 0; let images: HTMLImageElement[] = []; let free = () => {}; let shown = -1; let at = 0; let begun = 0;
  prop?.classList.remove("done"); // Motion can be switched off and on again while the page is open.
  if (prop && canvas) void loadFrames(`/assets/work/${prop.dataset.scene}${innerWidth <= 820 ? "-small" : ""}.bin`).then((loaded) => {
    if (!live) { loaded.free(); return; }
    images = loaded.images; free = loaded.free; canvas.width = images[0]!.naturalWidth; canvas.height = images[0]!.naturalHeight; begun = performance.now(); ask();
  }).catch(() => prop.classList.add("done")); // The finished picture stays.

  function draw(now: number) {
    raf = 0; if (!live) return; const H = innerHeight; let more = false;
    if (next) { const box = next.getBoundingClientRect(); if (box.top < H && box.bottom > 0) next.style.setProperty("--up", ease(clamp((-box.top - .12 * H) / (.62 * H))).toFixed(3)); }
    // The whole object fits under the title at first, and grows to its full size as the title leaves.
    if (scene && innerWidth > 820) scene.style.setProperty("--size", (.76 + .24 * ease(clamp(scrollY / (.45 * H)))).toFixed(3)); else scene?.style.removeProperty("--size");
    if (images.length && prop && canvas && scene?.isConnected) { // The page may already be gone when the next one opens.
      const box = scene.getBoundingClientRect();
      if (box.bottom > -H) {
        const hello = clamp((now - begun) / 1700); const wide = innerWidth > 820; const top = box.top + scrollY;
        // On a wide screen the object stands still while the words pass, and is done just before it moves on with them.
        const along = clamp(scrollY / Math.max(1, wide ? .94 * (top + box.height - prop.offsetHeight - (parseFloat(getComputedStyle(prop.parentElement!).top) || 0)) : top + prop.offsetHeight * .75 - .12 * H)); const goal = HELLO * ease(hello) + (1 - HELLO) * along;
        // Real things have weight: they follow the scroll a moment later instead of being tied to it.
        at = Math.abs(goal - at) < .002 ? goal : at + (goal - at) * .15; more = hello < 1 || at !== goal;
        const want = Math.round(clamp(at) * (images.length - 1));
        if (want !== shown) { const pen = canvas.getContext("2d")!; pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(images[want]!, 0, 0); shown = want; prop.classList.add("live"); }
      }
    }
    if (more) ask();
  }
  function ask() { if (!raf && live) raf = requestAnimationFrame(draw); }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); ask();
  return () => { live = false; cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); free(); prop?.classList.remove("live"); prop?.classList.add("done"); next?.style.removeProperty("--up"); scene?.style.removeProperty("--size"); };
}
