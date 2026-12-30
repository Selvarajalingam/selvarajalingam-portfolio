"use client";

import { useEffect, useRef } from "react";
import { guest } from "@/components/ball/guest";
import type { Milestone } from "@/lib/content/about";
import { createClimb } from "./climb-scene";
import { openingWidth, screens, steps } from "./score";

const lastWords = ["still", "climbing"];

/**
 * The journey as a staircase: climbed by the page's ball as the visitor scrolls, ending on the planet
 * from the intro. The picture is decoration. The list after it is the content, for screen readers and search, and it
 * is what everyone sees with reduced motion or without WebGL or JavaScript.
 */
export function Climb({ timeline, lead }: { timeline: Milestone[]; lead: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current; const media = matchMedia("(prefers-reduced-motion: reduce)"); if (!el) return;
    let scene: ReturnType<typeof createClimb> | null = null;
    const stop = () => { if (scene && guest.current === scene.visit) guest.current = null; scene?.destroy(); scene = null; };
    const start = () => { stop(); if (media.matches) return; scene = createClimb(el); guest.current = scene.visit; };
    start(); media.addEventListener("change", start);
    return () => { media.removeEventListener("change", start); stop(); };
  }, []);

  return <section className="climb" id="journey" aria-labelledby="journey-heading" ref={root} data-bg="#cfd1d4" data-ink="#080808" data-mat="0" style={{ "--screens": screens, "--word": openingWidth } as React.CSSProperties}>
    <div className="climb-track" aria-hidden="true" data-nosnippet="">
      <div className="climb-stage">
        <p className="climb-say">{lead}</p>
        <div className="climb-world">
          {steps.map((step, i) => step.year && <b className="climb-year" key={i} style={{ color: step.ink ?? step.face }}>{step.year}</b>)}
          {steps.map((step, i) => { const milestone = timeline.find(({ slug }) => slug === step.slug); return <div className="climb-step" key={i} style={{ background: step.face, "--lip-colour": step.lip } as React.CSSProperties}>
            {milestone && <div className="climb-text"><p>{milestone.title}</p><small>{milestone.organisation}, {milestone.period}.{milestone.note && milestone.slug !== "graduate" ? ` ${milestone.note}` : ""}</small></div>}</div>; })}
        </div>
        <div className="climb-night" />
        <p className="climb-last">{lastWords.map((word) => <span key={word}>{[...word].map((letter, i) => <b key={i}>{letter}</b>)}</span>)}</p>
      </div>
      <div className="climb-row"><div>{timeline.map((entry) => <p key={entry.slug}><span>{entry.period}</span>{entry.short}<small>{entry.organisation}</small></p>)}</div></div>
    </div>
    <div className="climb-list"><h1 id="journey-heading">My journey</h1><p>{lead}</p>
      <ol>{timeline.map((entry) => <li key={entry.slug}><p>{entry.period}</p><div><h2>{entry.title}</h2><p>{entry.organisation}</p>{entry.note && <p>{entry.note}</p>}</div></li>)}</ol></div>
  </section>;
}
