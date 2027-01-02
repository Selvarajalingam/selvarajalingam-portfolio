"use client";

import { useEffect } from "react";
import { loadFrames } from "@/lib/frames";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => t * t * (3 - 2 * t);
/** The cradle's frame at rest. Before it the first ball is out, after it the last one. */
const REST = 16;

/** Moves what stands on the board in the teach chapter. Everything follows the scroll, forwards and backwards; without motion the finished pictures stay. */
export function BoardScenes() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)"); let stop = () => {};
    const start = () => { stop(); stop = media.matches ? () => {} : play(); };
    start(); media.addEventListener("change", start);
    return () => { media.removeEventListener("change", start); stop(); };
  }, []);
  return null;
}

function play() {
  let raf = 0; let live = true; const frees: (() => void)[] = []; const files = new Map<string, Promise<HTMLImageElement[]>>();
  const items = [...document.querySelectorAll<HTMLElement>("[data-reel], [data-wake], [data-strip]")].map((el) => ({ el, reel: el.dataset.reel, canvas: el.querySelector("canvas"), property: el.dataset.wake !== undefined ? "--on" : "--drawn", near: false, asked: false, at: 0, shown: -1, images: [] as HTMLImageElement[], lift: 0, released: 0 }));
  type Item = (typeof items)[number];

  const file = (name: string) => { let found = files.get(name); if (!found) { found = loadFrames(`/assets/teach/${name}.bin`).then(({ images, free }) => { if (live) frees.push(free); else free(); return images; }); files.set(name, found); } return found; };
  async function load(item: Item) {
    item.asked = true;
    try {
      const images = await file(item.reel! + (item.reel !== "sphere" && innerWidth <= 820 ? "-small" : "")); if (!live) return;
      const full = images[item.reel === "cradle" ? REST : 0]!; item.canvas!.width = full.naturalWidth; item.canvas!.height = full.naturalHeight; item.images = images; ask();
    } catch { /* The finished picture stays. */ }
  }
  /** -1: the first ball is up, 0: at rest, 1: the last ball is up. The scroll lifts the first ball; let go, it swings by itself until it rests. */
  function swing(item: Item, now: number) {
    if (item.at < .6) { const lift = -ease(clamp((item.at - .12) / .5)); item.released = 0; item.lift += (lift - item.lift) * .25; return { value: item.lift, moving: Math.abs(lift - item.lift) > .004 }; }
    item.released ||= now; const t = (now - item.released) / 1000; const push = Math.exp(-t / 2.3); return push < .035 ? { value: 0, moving: false } : { value: -Math.cos(t * Math.PI * 2 / 1.3) * push, moving: true };
  }
  function paint(item: Item, want: number) {
    const picture = item.images[want]; if (want === item.shown || !picture) return; const { width, height } = item.canvas!; const c = item.canvas!.getContext("2d")!; c.clearRect(0, 0, width, height);
    if (item.reel === "cradle" && want !== REST) { const w = picture.naturalWidth; const x = want < REST ? 0 : width - w; c.drawImage(item.images[REST]!, 0, 0); c.clearRect(x, 0, w, height); c.drawImage(picture, x, 0); } else c.drawImage(picture, 0, 0);
    item.shown = want; item.el.classList.add("live");
  }
  function draw(now: number) {
    raf = 0; if (!live) return; let more = false; const H = innerHeight;
    for (const item of items) {
      if (!item.near) continue; const box = item.el.getBoundingClientRect(); const strip = item.property === "--drawn" && !item.reel;
      const goal = strip ? clamp((H * .92 - box.top) / (H * .3 + Math.min(box.height, H) * .45)) : clamp((H * .94 - box.top) / (H * .42 + Math.min(box.height, H) * .5));
      // Real things have weight: they follow the scroll a moment later instead of being tied to it.
      item.at = Math.abs(goal - item.at) < .002 ? goal : item.at + (goal - item.at) * (strip ? .2 : .16); if (item.at !== goal) more = true;
      if (!item.reel) { item.el.style.setProperty(item.property, String(strip ? item.at : ease(clamp((item.at - .3) / .7)))); continue; }
      if (!item.images.length) continue; const last = item.images.length - 1;
      if (item.reel === "cradle") { const { value, moving } = swing(item, now); if (moving) more = true; paint(item, Math.round((value + 1) / 2 * last)); }
      else if (item.reel === "books") paint(item, Math.round(clamp(item.at * 1.04) * last));
      else paint(item, Math.round(ease(item.at) * Number(item.el.dataset.to)));
    }
    if (more) ask();
  }
  function ask() { if (!raf && live) raf = requestAnimationFrame(draw); }
  const watch = new IntersectionObserver((entries) => { for (const entry of entries) { const item = items.find(({ el }) => el === entry.target)!; item.near = entry.isIntersecting; if (item.near && item.reel && !item.asked) void load(item); } ask(); }, { rootMargin: "130% 0px" });
  items.forEach(({ el }) => watch.observe(el)); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  return () => { live = false; cancelAnimationFrame(raf); watch.disconnect(); removeEventListener("scroll", ask); removeEventListener("resize", ask); frees.forEach((free) => free()); items.forEach(({ el, property, reel }) => { el.classList.remove("live"); if (!reel) el.style.removeProperty(property); }); };
}
