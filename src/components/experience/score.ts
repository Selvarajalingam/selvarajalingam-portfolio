import { grounds } from "@/lib/grounds";

/**
 * The climb, one entry per step. Steps with a `year` are as wide as the screen and carry a milestone. The blank ones are
 * the years in between: the ball skips up them, so the time is felt without being spelled out.
 * `roll` is how long the ball takes to cross the step, in beats of scroll.
 */
export type Step = { year?: string; roll: number; face: string; lip: string; ink?: string; mat: 0 | 1 | 2; slug?: "btech" | "graduate" | "trainer" | "me" };

const start = { face: "#b4b7bc", lip: "#dcdee1", ink: "#080808", mat: 0 } as const;
const study = { face: grounds.lacquer.bg, lip: "#b81524", mat: 0 } as const;
const teach = { face: grounds.board.bg, lip: "#2b5447", mat: 1 } as const;
const now = { face: "#080808", lip: "#3a3b3e", mat: 2 } as const;

export const steps: Step[] = [
  { ...start, year: "journey", roll: .7 },
  { ...study, year: "2020", roll: 1.5, slug: "btech" },
  { ...study, roll: .1 }, { ...study, roll: .1 }, { ...study, roll: .1 },
  { ...study, year: "2024", roll: 1.3, slug: "graduate" },
  { ...teach, year: "2024", roll: 1.5, slug: "trainer" },
  { ...teach, roll: .1 },
  { ...now, year: "2026", roll: 1.3, slug: "me" },
];

let beat = .25;
/** When the ball lands on each step and when it leaves, in beats. */
export const score = steps.map((step, i) => { const on = beat; const off = on + step.roll; beat = off + (step.year && steps[i + 1]?.year ? .5 : .36); return { on, off }; });
/** At the edge of the last step the ball balances, tips over the corner, and drops into the middle of the screen. */
const balance = .22; const tip = .44; const drop = .2;
const edge = score[score.length - 1]!.off;
/** The planet ending starts at the moment the falling ball reaches the middle. */
export const finale = edge + balance + tip + drop;

/** How far the ball has moved from its place on the edge, in ball radii, and how far short of the middle it stands. */
export function fallAt(beat: number) {
  const start = edge + balance; const letGo = finale - drop;
  // The corner is the pivot until a real ball would let go of it, at about 53 degrees. After that it is in free fall.
  const lean = .93 * Math.min(1, Math.max(0, (beat - start) / tip)) ** 2.2; const air = Math.min(.6, Math.max(0, beat - letGo));
  const x = Math.sin(lean) + 2 * air; const y = 1 - Math.cos(lean) + 1.2 * air + 9 * air * air;
  // The camera holds still while the ball falls 1.2 radii across and 1 down, and follows it from there.
  return { x, y, lean, short: { x: Math.min(0, x - short.x), y: Math.min(0, y - short.y) } };
}
const short = { x: 1.2, y: 1 };
export const end = finale + 2.8;
/** One beat is this share of the viewport's height. */
export const beatHeight = .54;
export const screens = Math.round((end * beatHeight + 1) * 1000) / 1000;
/** Width of "journey" in ems, so CSS can set the opening word at its final size before any script runs. */
export const openingWidth = 3.227;
