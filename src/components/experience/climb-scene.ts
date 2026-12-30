import type { Visit } from "@/components/ball/guest";
import { daylight } from "@/components/ball/renderer";
import { grounds } from "@/lib/grounds";
import { beatHeight, end, fallAt, finale, score, steps } from "./score";

type Placed = { el: HTMLElement; year: HTMLElement | null; text: HTMLElement | null; x: number; width: number; size: number; yearWidth: number; yearX: number; textWidth: number; land: number; leave: number };

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const ease = (t: number) => t * t * (3 - 2 * t);
const expo = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : (1 - 2 ** (-9 * t)) / (1 - 2 ** -9);
const inOut = (t: number) => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
const last = steps.length - 1;
/** Baseline of Mona Sans in a line box of 1em. */
const baseline = .862;

/** The planet that ends the climb: its radius and its top edge. The milestones have to fit below that edge. */
export function planetAt(width: number, height: number) { const phone = width < 700 && height > width; return { r: Math.max(height * 1.05, width * .9), top: height * (phone ? .5 : .6) }; }

export function createClimb(root: HTMLElement) {
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
  const track = find(".climb-track"); const stage = find(".climb-stage"); const say = find(".climb-say"); const night = find(".climb-night"); const words = find(".climb-last"); const row = find(".climb-row > div");
  const years = all(".climb-year")[Symbol.iterator](); const [first, second] = all(".climb-last > span") as [HTMLElement, HTMLElement]; const letters = all(".climb-last b"); const cells = [...row.children] as HTMLElement[];
  const placed: Placed[] = all(".climb-step").map((el, i) => ({ el, year: steps[i]!.year ? years.next().value ?? null : null, text: el.querySelector<HTMLElement>(".climb-text"), x: 0, width: 0, size: 0, yearWidth: 0, yearX: 0, textWidth: 0, land: 0, leave: 0 }));
  let width = 0; let height = 0; let gutter = 0; let radius = 0; let opening = 0; let rise = 0; let lip = 0; let phone = false; let shown = false; let leaving = false; let drawn = "";

  function measure() {
    width = document.documentElement.clientWidth; height = stage.clientHeight; gutter = parseFloat(getComputedStyle(say).left); phone = width < 700 && height > width; drawn = "";
    rise = height * (phone ? .1 : .15); lip = height * .032; radius = phone ? Math.min(height * .055, width * .12) : Math.min(height * .082, width * .06);
    let x = 0;
    placed.forEach((step, i) => {
      const { year } = step; step.x = x; step.width = (year ? 1 : phone ? .36 : .2) * width; x += step.width;
      step.land = step.x + (year ? Math.min(step.width * .14, radius * 3) : step.width * .32); step.leave = step.x + step.width * (year ? 1 : .68) - (year ? radius * 1.5 : 0);
      if (!year) return;
      year.style.fontSize = "100px"; const em = year.offsetWidth / 100;
      const room = width - 2 * gutter - (i ? 0 : .36 * Math.min(height * .6, width));
      step.size = Math.min(room / em, height * (i ? phone ? .3 : .4 : .5));
      // 2026 stands at the end of its step, so the ball comes to rest as its full stop. Its text fits the half screen beside it.
      if (i === last && !phone) step.size = Math.min(step.size, (width * .5 - gutter - radius * 2.65) / em);
      step.yearWidth = em * step.size; year.style.fontSize = `${step.size}px`;
      step.yearX = i === last ? step.width - radius * 1.3 - step.yearWidth : gutter * (i ? .8 : 1);
      if (step.text) { step.text.style.maxWidth = `${Math.min(width - 2 * gutter, phone ? width : i === last ? width * .5 - radius * 1.2 - gutter * 2.05 : width * .66)}px`; step.textWidth = step.text.offsetWidth; }
    });
    opening = .15 * placed[0]!.size; placed[0]!.land = placed[0]!.yearX + placed[0]!.yearWidth + opening * 1.35; placed[last]!.leave = placed[last]!.x + width;
    words.style.fontSize = "100px"; const a = first.offsetWidth / 100; const b = second.offsetWidth / 100; const gap = .24; const line = a + gap + b;
    const size = phone ? Math.min((width - 2 * gutter) / b, height * .2) : Math.min((width - 2 * gutter) / line, height * .36); const base = height * (phone ? .44 : .535); const left = phone ? gutter : (width - line * size) / 2;
    words.style.fontSize = `${size}px`;
    first.style.left = `${left}px`; first.style.top = `${base - size * (phone ? 1.68 : .86)}px`; second.style.left = `${phone ? left : left + (a + gap) * size}px`; second.style.top = `${base - size * .86}px`;
  }

  /** How high the camera looks: the height of the step, eased across each hop. */
  const watch = (beat: number) => { let y = 0; for (let i = 1; i <= last; i++) y += rise * ease(ramp(beat, score[i - 1]!.off - .12, score[i]!.on + .12)); return y; };
  function ballAt(beat: number) {
    for (let i = 0; i < last; i++) {
      const { on, off } = score[i]!; const here = placed[i]!; const next = placed[i + 1]!;
      if (beat <= off) { const k = ramp(beat, on, off); return { x: mix(here.land, here.leave, i ? k : k * k), y: i * rise, gap: 0, step: i }; }
      const landing = score[i + 1]!.on; if (beat < landing) { const k = ramp(beat, off, landing); const up = 4 * k * (1 - k) * (rise * .5 + height * .13); return { x: mix(here.leave, next.land, k), y: mix(i, i + 1, k) * rise + up, gap: up, step: i }; }
    }
    const here = placed[last]!; return { x: mix(here.land, here.leave, ramp(beat, score[last]!.on, score[last]!.off)), y: last * rise, gap: 0, step: last };
  }
  /** Each step gives a little under the ball, like a piano key. */
  const give = (i: number, beat: number) => { const q = beat - score[i]!.on; return i && q > 0 && q < .5 ? Math.sin(q / .5 * Math.PI) * Math.exp(-q * 5) * height * .022 : 0; };

  function visit(now: number): Visit | null {
    const box = track.getBoundingClientRect(); const viewport = innerHeight;
    if (box.bottom <= 0 || box.top > viewport) { if (shown) { shown = false; root.classList.remove("on"); } return null; }
    if (!width) measure();
    if (!shown) { shown = true; root.classList.add("on"); }
    const beat = clamp(-box.top / (beatHeight * height), 0, end); const time = now / 1000; const T = ramp(beat, finale, end);
    const offset = Math.min(0, box.bottom - height) + Math.max(0, box.top); // the stage scrolls away with the page once the climb is over
    const ball = ballAt(beat); let r = mix(opening, radius, ease(ramp(beat, .3, score[1]!.on)));
    // Along the last step the picture settles so that the fall ends exactly in the middle of the screen.
    const near = ease(ramp(beat, score[last]!.on + .1, score[last]!.off)); const fall = fallAt(beat); const falling = fall.lean > 0;
    const floor = mix(mix(.8, phone ? .54 : .56, ease(ramp(beat, score[0]!.off - .35, score[1]!.on + .2))) * height, height * .5 + radius, near) + watch(beat) + fall.short.y * radius * near - (falling ? fall.y * radius : 0);
    if (falling) { ball.x += fall.x * radius; ball.y -= fall.y * radius; }
    const camera = ball.x - mix(placed[0]!.land, width * .5, ease(ramp(beat, .3, score[1]!.on + .2))) - fall.short.x * radius * near;
    let x = ball.x - camera; let y = floor - ball.y - r + (ball.gap ? 0 : give(ball.step, beat));
    const mat = steps.findLastIndex((_, i) => beat >= score[i]!.on); const to = steps[Math.max(0, mat)]!.mat; const change = steps.findIndex((step) => step.mat === to);
    let from: number = to ? to - 1 : 0; let into: number = to; let blend = to ? ramp(beat, score[change]!.on, score[change]!.on + .09) : 0; let shadow = 1 - ramp(fall.lean, .05, .5); const film = { ...daylight, gap: clamp(ball.gap / r, 0, 6), edge: ball.step === last ? (placed[last]!.x + width - ball.x) / radius : daylight.edge };
    const dark = expo(ramp(T, 0, .36));
    const reach = r * .9 + dark * Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.03; const flood = dark > 0 && dark < 1 ? { x, y, reach, ink: grounds.night.ink } : null;

    const key = `${beat.toFixed(4)}`;
    if (drawn !== key) {
      drawn = key;
      placed.forEach((step, i) => {
        const left = step.x - camera; const top = floor - i * rise + give(i, beat); const seen = left < width + 4 && left + step.width > -4 && dark < 1; const lifted = i ? lip * .5 - 1 : 0;
        if (step.year) step.year.style.visibility = left < width + 4 && left + Math.max(step.width, step.yearWidth) > -4 && dark < 1 ? "visible" : "hidden";
        if (step.year) step.year.style.transform = `translate(${left + step.yearX}px,${top - step.size * baseline - lifted}px)`;
        step.el.style.visibility = seen ? "visible" : "hidden"; if (!seen) return;
        step.el.style.width = `${step.width + 1}px`; step.el.style.height = `${Math.max(0, height - top) + 40}px`; step.el.style.transform = `translate(${left}px,${top - lip * .5}px)`;
        if (step.text) step.text.style.transform = `translateX(${clamp(gutter - left, Math.min(gutter, step.width), Math.max(gutter, step.width - step.textWidth - gutter))}px)`;
      });
      const intro = 1 - ease(ramp(beat, .35, .9)); say.style.opacity = String(intro); say.style.transform = `translateY(${-(1 - intro) * 30}px)`; say.style.visibility = intro ? "visible" : "hidden";
      night.style.visibility = dark ? "visible" : "hidden"; night.style.clipPath = dark >= 1 ? "none" : `circle(${reach}px at ${x}px ${y}px)`;
      letters.forEach((letter, i) => { const k = expo(ramp(T, .52 + i * .017, .79 + i * .017)); letter.style.transform = `translateY(${(1 - k) * 2}em)`; letter.style.visibility = k > 0 ? "visible" : "hidden"; });
      const cellsIn = ramp(T, .8, .98); row.style.visibility = cellsIn && !leaving ? "visible" : "hidden"; cells.forEach((cell, i) => { const k = ease(ramp(cellsIn, i * .14, .55 + i * .14)); cell.style.opacity = String(k); cell.style.transform = `translateY(${(1 - k) * 16}px)`; });
      const ink = dark >= 1 ? grounds.night : grounds.silver; root.dataset.bg = ink.bg; root.dataset.ink = ink.ink;
    }
    if (T > 0) { // the ball becomes the planet the intro opened on
      const e = inOut(ramp(T, .1, .74)); const planet = planetAt(width, height); const top = mix(y - r, planet.top, e);
      x = mix(x, width * .5, e); r = Math.exp(mix(Math.log(r), Math.log(planet.r), e)); y = top + r; from = 2; into = 0; blend = ramp(T, .05, .2); shadow = 0;
      film.key = 1 - ramp(T, .12, .5) * .93; film.ambient = 1 - ramp(T, .15, .6) * .8; film.macro = ramp(T, .45, .75); film.rim = ease(ramp(T, .34, .66)) * 1.05; film.rimAngle = mix(-1.1, .32, ease(ramp(T, .38, 1))) + Math.sin(time * .22) * .13;
    }
    const angle = -ball.x / radius * .9 - T * .5 - (T ? time % 600 * .012 * T : 0); const [c, s, d, f] = [Math.cos(angle), Math.sin(angle), Math.cos(.45), Math.sin(.45)];
    return { x, y: y + offset, r, from, to: into, mix: blend, shadow, ground: dark > .5 ? grounds.night : grounds.silver, spin: [c, s * d, s * f, -s, c * d, c * f, 0, -f, d], film, clip: Math.max(0, viewport - (height + offset)), flood };
  }

  const refit = () => { width = 0; }; const depart = () => { leaving = true; row.style.visibility = "hidden"; };
  addEventListener("resize", refit); addEventListener("selva:depart", depart);
  return { visit, destroy() { removeEventListener("resize", refit); removeEventListener("selva:depart", depart); root.classList.remove("on"); } };
}
