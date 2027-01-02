"use client";

import { useEffect } from "react";

/** Brings the About page to life. The code loads after the page, which is complete and readable without it. */
export function AboutScenes() {
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)"); let stop: (() => void) | null = null; let live = true;
    const start = () => { void import("./scenes").then(({ runScenes }) => { const root = document.querySelector<HTMLElement>(".about"); if (!live || !root) return; stop?.(); stop = runScenes(root, media.matches); }).catch(() => {}); };
    start(); media.addEventListener("change", start);
    return () => { live = false; media.removeEventListener("change", start); stop?.(); };
  }, []);
  return null;
}
