"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { groundForPath } from "@/lib/grounds";
import { BallEngine } from "./engine";

/** The persistent layer behind and in front of every page: page colour, colour flood, page transition and the ball. */
export function BallStage() {
  const canvas = useRef<HTMLCanvasElement>(null); const bg = useRef<HTMLDivElement>(null); const flood = useRef<HTMLDivElement>(null); const veil = useRef<HTMLDivElement>(null);
  const engine = useRef<BallEngine | null>(null); const lenis = useRef<Lenis | null>(null);
  const router = useRouter(); const pathname = usePathname(); const shown = useRef(pathname);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0; let cancelled = false; let unstick: ReturnType<typeof setTimeout>;
    function start() {
      if (cancelled || !canvas.current || !bg.current || !flood.current || !veil.current) return;
      const still = media.matches;
      const current = engine.current = new BallEngine({ canvas: canvas.current, bg: bg.current, flood: flood.current, veil: veil.current }, still);
      engine.current.start();
      // Loaded on demand to keep it out of the initial bundle. Native scrolling works until it arrives, or if it fails.
      if (!still) void import("lenis").then(({ default: Smooth }) => {
        if (cancelled || engine.current !== current) return;
        const scroller = new Smooth({ lerp: .115, wheelMultiplier: 1, autoRaf: false }); lenis.current = scroller;
        if (document.documentElement.classList.contains("intro")) scroller.stop();
        const tick = (now: number) => { scroller.raf(now); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
      }).catch(() => {});
      landOnHash(true);
    }
    function stop() { cancelAnimationFrame(raf); lenis.current?.destroy(); lenis.current = null; engine.current?.destroy(); engine.current = null; }
    function restart() { stop(); start(); }
    function landOnHash(immediate: boolean) {
      const id = decodeURIComponent(window.location.hash.slice(1)); const target = id ? document.getElementById(id) : null;
      if (target?.classList.contains("open") && engine.current) go(engine.current.chapterOffset(target), immediate);
    }
    function go(top: number, immediate: boolean) { if (lenis.current) lenis.current.scrollTo(top, { immediate, duration: 1.8, force: true }); else window.scrollTo({ top, behavior: "instant" }); }
    // Capture phase: runs before next/link, which leaves prevented clicks alone.
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !engine.current) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || /^\/(api|assets)\//.test(url.pathname)) return;
      if (url.pathname === window.location.pathname) {
        const target = url.hash ? document.getElementById(url.hash.slice(1)) : null;
        if (!target?.classList.contains("open")) return;
        event.preventDefault(); window.history.pushState(null, "", url.hash); go(engine.current.chapterOffset(target), false); return;
      }
      if (media.matches) return;
      event.preventDefault();
      if (engine.current.isDeparting) return;
      const destination = url.pathname + url.search + url.hash;
      router.prefetch(destination);
      void engine.current.depart(groundForPath(url.pathname)).then(() => router.push(destination));
      clearTimeout(unstick); unstick = setTimeout(() => { if (engine.current?.isDeparting) window.location.assign(destination); }, 6000);
    }
    const pause = () => lenis.current?.stop(); const resume = () => lenis.current?.start(); const land = () => landOnHash(true);
    document.addEventListener("click", onClick, true);
    media.addEventListener("change", restart);
    window.addEventListener("selva:menu-open", pause); window.addEventListener("selva:menu-close", resume); window.addEventListener("selva:arrived", land); window.addEventListener("selva:intro-end", resume);
    void document.fonts.ready.then(start);
    return () => {
      cancelled = true; clearTimeout(unstick); stop(); document.removeEventListener("click", onClick, true); media.removeEventListener("change", restart);
      window.removeEventListener("selva:menu-open", pause); window.removeEventListener("selva:menu-close", resume); window.removeEventListener("selva:arrived", land); window.removeEventListener("selva:intro-end", resume);
    };
  }, [router]);

  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    lenis.current?.resize();
    if (!window.location.hash) { if (engine.current?.isDeparting) { lenis.current?.scrollTo(0, { immediate: true, force: true }); window.scrollTo({ top: 0, behavior: "instant" }); } }
    engine.current?.arrive();
    window.dispatchEvent(new Event("selva:arrived"));
  }, [pathname]);

  return <div aria-hidden="true"><div className="stage-bg" ref={bg} /><div className="stage-flood" ref={flood} /><div className="stage-veil" ref={veil} /><canvas className="stage-ball" ref={canvas} /></div>;
}
