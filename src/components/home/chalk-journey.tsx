import { BoardObject, Screens } from "./board-objects";

type Step = { title: string; body: string };

// Deterministic specks, so the server and browser render the same chalk texture.
const speck = (seed: number) => { const value = Math.sin(seed * 127.1) * 43758.5453; return value - Math.floor(value); };
const specks = Array.from({ length: 220 }, (_, i) => ({ x: Math.round(speck(i + 1) * 640) / 10, y: Math.round(speck(i + 401) * 640) / 10, r: Math.round((.5 + speck(i + 801) * 1.3) * 10) / 10, light: i % 3 !== 0 }));

/** The chalk ball draws this line as the page scrolls; without motion the steps read as a plain list. */
export function ChalkJourney({ steps }: { steps: Step[] }) {
  return <div className="path" data-stop="path"><svg aria-hidden="true"><defs><pattern id="chalk" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#f1f4ef" fillOpacity=".5" />{specks.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.light ? "#f1f4ef" : "#14312a"} fillOpacity={s.light ? 1 : .8} />)}</pattern></defs><path data-line="" fill="none" stroke="url(#chalk)" strokeWidth="13" strokeLinecap="round" /></svg>
    <ol>{steps.map((step, i) => <li key={step.title}><h3>{step.title}</h3><p>{step.body}</p>{objects[i]}</li>)}</ol></div>;
}

/** What stands on the board beside each step, in the space the chalk line leaves free. */
const objects = [<BoardObject key="books" name="books" />, <BoardObject key="cradle" name="cradle" />, <Screens key="screens" />];
