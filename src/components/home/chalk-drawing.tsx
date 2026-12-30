import drawings from "./drawings.json";

type Stroke = { d: string; w: number; fill?: number };
export type DrawingName = keyof typeof drawings;

/**
 * A chalk drawing: real strokes, so ChalkInk can draw them one after another as the page scrolls.
 * Without motion or JavaScript they are simply there. Drawings are decoration; the words beside them say the same.
 */
export function ChalkDrawing({ name }: { name: DrawingName }) {
  const { box, strokes } = drawings[name] as { box: number[]; strokes: Stroke[] };
  return <svg className="drawing" viewBox={`0 0 ${box[0]} ${box[1]}`} aria-hidden="true" data-ink="">
    <g stroke="url(#chalk-grain)" strokeLinecap="round" strokeLinejoin="round">{strokes.map((stroke, i) => <path key={i} d={stroke.d} strokeWidth={stroke.w} fill={stroke.fill ? "var(--ground)" : "none"} />)}</g></svg>;
}

/** Words on a strip of yellow paper, which ChalkInk rolls out behind them. The dark copy of the words shows only where the paper is. */
export function Highlighted({ children }: { children: string }) { return <span className="noted" data-ink="strip" data-text={children}><i aria-hidden="true" />{children}</span>; }
