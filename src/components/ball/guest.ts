import type { Ground } from "@/lib/grounds";
import type { FilmLight } from "./renderer";

/**
 * What a scene asks of the shared ball for one frame. `clip` hides that many pixels at the bottom of the canvas.
 * `flood` is a colour spreading from a point, so each word of the site header can change as it is reached.
 */
export type Visit = { x: number; y: number; r: number; from: number; to: number; mix: number; shadow: number; ground: Ground; spin: number[]; film: FilmLight; clip: number; flood: Flood | null };
export type Flood = { x: number; y: number; reach: number; ink: string };

/**
 * A scene that borrows the ball while it is on screen. The engine calls it once a frame; null gives the ball back.
 * `placed` says the scene has already put the ball where the page wants it, so the engine does not bring it in from above.
 */
export const guest: { current: ((now: number) => Visit | null) | null; placed: boolean } = { current: null, placed: false };
