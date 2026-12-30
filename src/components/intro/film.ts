import { createRenderer } from "@/components/ball/renderer";
import { grounds } from "@/lib/grounds";

export type Film = { skip: () => void; destroy: () => void };
type Seat = { x: number; y: number; r: number };

/* The score, in seconds. Every hit is a landing: teach, build, create, innovate, selva. */
const HANG = 2.78;
const HITS = [3.08, 3.8, 4.48, 5.14, 6.08] as const;
const SETTLE = [6.08, 6.34, 6.47] as const;
const LAND = HITS[4];
const END = 7.05;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const ease = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const expo = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - 2 ** (-10 * t);
const inOut = (t: number) => t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number];
const centre = (el: Element): Seat => { const box = el.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 }; };
/** Everything except a circle: the film opens onto the real homepage beneath it. */
const hole = (w: number, h: number, x: number, y: number, r: number) => `path(evenodd, "M0 0H${w}V${h}H0ZM${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z")`;

/** The opening close-up. However wide the window, the top edge stays at least a third of the way down, clear of the upper bar. */
export function planetFor(width: number, height: number) { const r = Math.max(height * .92, width * .62); return { r, y: Math.max(height * 1.32, r + height * .328) }; }

/** Plays the intro over the homepage. `land` fires as the ball becomes the full stop of selva, `rest` when the site's own ball can take over, `end` when the film can be hidden. */
export function playFilm(root: HTMLElement, on: { land: () => void; rest: () => void; end: () => void }): Film | null {
  const canvas = root.querySelector("canvas")!; const camera = root.querySelector<HTMLElement>(".film-camera")!; const stack = root.querySelector<HTMLElement>(".film-scenes")!;
  const name = root.querySelector<HTMLElement>(".film-name")!; const bars = [...root.querySelectorAll<HTMLElement>(".film-bar")];
  const scenes = [...root.querySelectorAll<HTMLElement>(".film-scene")].map((el) => ({ el, word: el.querySelector<HTMLElement>(".word")!, seat: el.querySelector(".seat")!, letters: [...el.querySelectorAll<HTMLElement>(".w b")] }));
  const heroWord = document.querySelector<HTMLElement>(".hero .word"); const heroSeat = heroWord?.querySelector(".seat");
  const renderer = createRenderer(canvas, { film: true, maxRatio: 1.75 });
  if (!renderer || !heroWord || !heroSeat) { on.end(); return null; }
  const looks = [{ bg: "#000000", ink: "#ffffff", mat: 0 }, grounds.board, grounds.steel, grounds.lacquer, grounds.night, grounds.silver];
  const hosts = [null, ...scenes.map((scene) => scene.word), heroWord];

  let W = 0; let H = 0; let seats: Seat[] = [];
  function measure() { camera.style.transform = "none"; W = innerWidth; H = innerHeight; seats = [...scenes.map((scene) => centre(scene.seat)), centre(heroSeat!)]; }

  /** One gravity for the whole film, so every arc feels like the same heavy object. */
  function ballAt(t: number) {
    const g = 6.3 * H; const first = seats[0]!; const apex = { x: W * .5, y: first.y - g * (HITS[0] - HANG) ** 2 / 2, r: first.r };
    if (t < HANG) { // a planet, until the camera pulls back
      const e = inOut(ramp(t, 1.78, 2.62)); const planet = planetFor(W, H);
      const rise = easeOut(ramp(t, .2, 1.9)) * H * .05;
      return { x: W * .5, y: mix(planet.y - rise, apex.y, e), r: Math.exp(mix(Math.log(planet.r), Math.log(apex.r), e)), gap: 9, landed: 0 };
    }
    if (t < HITS[0]) { const u = (t - HANG) / (HITS[0] - HANG); const y = mix(apex.y, first.y, u * u); return { x: mix(apex.x, first.x, u), y, r: first.r, gap: (first.y - y) / first.r, landed: 0 }; }
    for (let i = 0; i < 4; i++) if (t < HITS[i + 1]!) {
      const d = HITS[i + 1]! - HITS[i]!; const u = (t - HITS[i]!) / d; const a = seats[i]!; const b = seats[i + 1]!; const up = g * d * d / 2 * u * (1 - u); const r = mix(a.r, b.r, ease(u));
      return { x: mix(a.x, b.x, u), y: mix(a.y + a.r, b.y + b.r, u) - r - up, r, gap: up / r, landed: i + 1 };
    }
    const home = seats[4]!;
    for (let i = 0; i < 2; i++) if (t < SETTLE[i + 1]!) { const d = SETTLE[i + 1]! - SETTLE[i]!; const u = (t - SETTLE[i]!) / d; const up = g * d * d / 2 * u * (1 - u); return { ...home, y: home.y - up, gap: up / home.r, landed: 5 }; }
    return { ...home, gap: 0, landed: 5 };
  }

  function draw(t: number) {
    const p = ballAt(t); const n = p.landed;
    name.style.opacity = String(ease(ramp(t, .55, 1.1)) * (1 - ease(ramp(t, 1.72, 2))));
    name.style.letterSpacing = `${mix(.12, -.035, easeOut(ramp(t, .5, 2)))}em`;
    const reach = (seat: Seat) => Math.hypot(Math.max(seat.x, W - seat.x), Math.max(seat.y, H - seat.y)) * 1.03;
    scenes.forEach((scene, i) => {
      const q = t - HITS[i]!; const k = expo(clamp(q / .62)); const seat = seats[i]!; const over = i < 3 && t > HITS[i + 1]! + .64;
      scene.el.style.visibility = q <= 0 || over ? "hidden" : "visible";
      if (q <= 0 || over) return;
      scene.el.style.clipPath = k >= 1 ? "none" : `circle(${seat.r + k * reach(seat)}px at ${seat.x}px ${seat.y + seat.r * .6}px)`;
      scene.letters.forEach((letter, j) => { letter.style.transform = `translateY(${(1 - expo(clamp((q - (scene.letters.length - 1 - j) * .028) / .5))) * 112}%)`; });
    });
    if (t >= LAND) { const home = seats[4]!; const k = expo(clamp((t - LAND) / .62)); stack.style.clipPath = k >= 1 ? "inset(100%)" : hole(W, H, home.x, home.y + home.r * .6, home.r + k * reach(home)); }
    const open = inOut(ramp(t, LAND + .02, LAND + .8)); bars[0]!.style.transform = `translateY(${-open * 101}%)`; bars[1]!.style.transform = `translateY(${open * 101}%)`;
    const since = n ? t - HITS[n - 1]! : 1; const shake = Math.exp(-since * 26);
    camera.style.transform = n && shake > .02 ? `translateY(${Math.sin(since * 95) * shake * H * .0065}px)` : "none";
    canvas.style.opacity = String(1 - ramp(t, SETTLE[2], SETTLE[2] + .3));

    const dark = n === 0; const key = dark ? ease(ramp(t, 1.15, 1.95)) : 1; const look = looks[n]!;
    const ax = -(t < HANG ? t * .16 : .42 + (t - HANG) * 2.3); const az = t < HANG ? t * .05 : .13 - (t - HANG) * .8;
    const [c, s, d, e] = [Math.cos(ax), Math.sin(ax), Math.cos(az), Math.sin(az)];
    renderer!.draw({ x: p.x, y: p.y, r: p.r, from: looks[Math.max(0, n - 1)]!.mat, to: look.mat, mix: n ? ramp(since, 0, .07) : 0, shadow: dark ? 0 : 1,
      light: [dark ? mix(-5.5, 0, easeOut(ramp(t, 1.05, 2.2))) : 0, 0], ground: rgb(look.bg), ink: rgb(look.ink), spin: [d, e, 0, -e * c, d * c, s, e * s, -d * s, c],
      word: hosts[n] ? { el: hosts[n]!, strength: clamp(1 - p.gap * 1.6) * ramp(since, .1, .4) } : null,
      film: { edge: 99, gap: clamp(p.gap, 0, 6), ambient: dark ? key * .9 : 1, key, rim: dark ? ease(ramp(t, .15, .6)) * (1 - .75 * ramp(t, 1.9, 2.4)) : 0, rimAngle: mix(-.95, .5, ease(ramp(t, .15, 2.1))), macro: dark ? 1 - ramp(t, 1.9, 2.4) : 0 } });
  }

  let t = 0; let last = 0; let raf = 0; let landed = false; let rested = false; let done = false; let frames = 0; let slow = 0;
  function finish() { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener("resize", measure); on.end(); canvas.width = canvas.height = 1; }
  function tick(now: number) {
    const step = last ? (now - last) / 1000 : 0; last = now; t += Math.min(.1, step);
    // A device that cannot keep up goes straight to the landing instead of stuttering through the film.
    if (++frames > 1 && frames <= 16) slow += step; if (frames === 16 && slow / 15 > .14 && t < LAND) t = LAND;
    if (t >= LAND && !landed) { landed = true; on.land(); measure(); }
    if (t >= SETTLE[2] && !rested) { rested = true; on.rest(); }
    draw(Math.min(t, END));
    if (t >= END || (landed && scrollY > 4)) finish(); else raf = requestAnimationFrame(tick);
  }
  measure(); addEventListener("resize", measure);
  raf = requestAnimationFrame(tick);
  return { skip() { t = Math.max(t, LAND); }, destroy() { done = true; cancelAnimationFrame(raf); removeEventListener("resize", measure); } };
}
