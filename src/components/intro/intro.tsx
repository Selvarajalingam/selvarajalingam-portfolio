"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { grounds } from "@/lib/grounds";
import { introKey } from "@/lib/intro";
import { Word } from "@/components/type/words";
import type { Film } from "./film";

declare global { interface Window { __intro?: ReturnType<typeof setTimeout> } }

const scenes = [["teach", grounds.board], ["build", grounds.steel], ["create", grounds.lacquer], ["innovate", grounds.night]] as const;

/** The opening film. Hidden unless the bootstrap script asked for it; its code is loaded only then. */
export function Intro({ name }: { name: string }) {
  const root = useRef<HTMLDivElement>(null); const film = useRef<Film | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    const html = document.documentElement; const stage = root.current;
    if (!html.classList.contains("intro") || !stage) return;
    let cancelled = false;
    const outside = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== stage && !["SCRIPT", "STYLE"].includes(el.tagName));
    const release = () => outside.forEach((el) => { el.inert = false; });
    function land() { html.classList.add("intro-land"); release(); try { sessionStorage.setItem(introKey, "played"); } catch { /* It may play again; nothing else depends on this. */ } window.dispatchEvent(new Event("selva:intro-end")); }
    function end() { clearTimeout(window.__intro); if (!html.classList.contains("intro-land")) land(); html.classList.remove("intro", "intro-set"); film.current = null; }
    outside.forEach((el) => { el.inert = true; });
    // No visible control, but Escape still jumps to the landing for anyone who needs the motion to stop.
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") film.current?.skip(); };
    addEventListener("keydown", onKey);
    void Promise.all([import("./film"), document.fonts.ready]).then(([{ playFilm }]) => {
      // The bootstrap's safety timer may already have shown the site.
      if (cancelled || !html.classList.contains("intro")) { if (!cancelled) release(); return; }
      clearTimeout(window.__intro);
      film.current = playFilm(stage, { land, rest: () => html.classList.add("intro-set"), end });
    }).catch(end);
    return () => { cancelled = true; removeEventListener("keydown", onKey); film.current?.destroy(); film.current = null; release(); };
  }, []);
  // The landing styles belong to the first screen only; after that the homepage opens as usual.
  useEffect(() => { if (pathname !== "/") document.documentElement.classList.remove("intro", "intro-set", "intro-land"); }, [pathname]);

  return <div className="intro-film" ref={root} data-nosnippet="">
    <div className="film-camera" aria-hidden="true"><div className="film-scenes">{scenes.map(([text, ground]) => <div className="film-scene" key={text} data-bg={ground.bg} data-ink={ground.ink} data-mat={ground.mat} style={{ background: ground.bg, color: ground.ink }}><Word text={text} max={.56} as="span" /></div>)}</div>
      <canvas /><p className="film-name">{name}</p></div>
    <div className="film-bar" aria-hidden="true" /><div className="film-bar" aria-hidden="true" />
  </div>;
}
