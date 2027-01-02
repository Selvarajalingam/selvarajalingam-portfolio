import type { Ground } from "@/lib/grounds";
import { guest, type Flood, type Visit } from "./guest";
import { createRenderer, daylight, type FilmLight } from "./renderer";

/**
 * Moves one ball through the page. Everything is derived from the scroll position, so the ball can be read
 * forwards, backwards or from a deep link. Markup declares where it may rest:
 *   data-stop="title | dot"   a heading; the ball becomes its full stop
 *   data-stop="open"          a chapter opener; the ball floods the page with the chapter's colour
 *   data-stop="next"          the end of a project; the ball floods the page with the next project's colour
 *   data-stop="connect"       the closing flood back to silver
 *   data-stop="panel"         a project panel; the ball takes a place in its drawing, then opens its screens
 *   data-stop="art"           a project drawing inside a case study
 *   data-stop="rail"          a list; the ball rolls down its rows
 *   data-stop="path"          the chalk line the ball draws
 *   data-stop="light"         the ball follows the pointer and lights the words
 *   data-stop="foot"          the closing wordmark
 * A scene can also borrow the ball for as long as it is on screen (see guest.ts, the climb on the Experience page and the About page).
 * `data-cover` marks a section that lies under the header with its own `data-bg` and `data-ink`; `data-fade` marks what must fade out just below the header.
 */
type Point = { x: number; y: number; r: number };
type Stop = { mat: number; from: number; to: number; at: () => Point; rests?: boolean; word?: HTMLElement; seat?: HTMLElement; floats?: boolean; run?: number; below?: boolean };
type Opener = { start: number; end: number; ground: Ground; letters?: HTMLElement[]; rise: number; risen: number; content?: HTMLElement; drawn?: number };
type Rail = { el: HTMLElement; rows: HTMLElement[]; from: number; to: number; active?: HTMLElement | null };
type Panel = { el: HTMLElement; reveal: HTMLElement | null; open: number; opened: number; ground: Ground; shown?: number };

export type StageElements = { canvas: HTMLCanvasElement; bg: HTMLElement; flood: HTMLElement; veil: HTMLElement };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const ease = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const grow = (t: number) => t * t * (2 - t);
const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number];
const all = (selector: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>(selector)];
const pageTop = (el: Element) => el.getBoundingClientRect().top + scrollY;
const none = "circle(0px at 0px 0px)";
/** The middle of the words themselves: an item's box can be much wider than its text. */
function textCentre(el: Element) { const range = document.createRange(); range.selectNodeContents(el); const box = range.getBoundingClientRect(); return box.left + box.width / 2; }
function bounce(t: number) {
  const n = 7.5625;
  if (t < 1 / 2.75) return n * t * t;
  if (t < 2 / 2.75) { const s = t - 1.5 / 2.75; return n * s * s + .75; }
  if (t < 2.5 / 2.75) { const s = t - 2.25 / 2.75; return n * s * s + .9375; }
  const s = t - 2.625 / 2.75; return n * s * s + .984375;
}
function centre(el: Element): Point { const box = el.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: Math.max(1, box.width / 2) }; }
function readGround(el: HTMLElement | null | undefined): Ground {
  return { bg: el?.dataset.bg ?? "#cfd1d4", ink: el?.dataset.ink ?? "#080808", mat: Number(el?.dataset.mat ?? 0) as Ground["mat"] };
}

/** While the intro film hides the page, one warm-up frame is enough. */
const covered = () => { const state = document.documentElement.classList; return state.contains("intro") && !state.contains("intro-land"); };

export class BallEngine {
  private renderer: ReturnType<typeof createRenderer>;
  private width = 0; private height = 0; private raf = 0; private last: (Point & { scroll: number }) | null = null; private key = "";
  private stops: Stop[] = []; private openers: Opener[] = []; private rails: Rail[] = []; private panels: Panel[] = [];
  private path: { el: HTMLElement; svg: SVGElement; points: DOMPoint[]; height: number } | null = null;
  private base: Ground = readGround(null);
  private hero: { el: HTMLElement; from: Ground; to: Ground; k: number; started: number } | null = null;
  private heroTimer: ReturnType<typeof setTimeout> | undefined;
  private spin = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  private pointer = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  private intro: { kind: "drop" | "travel"; started: number; from: Point; mat: number } | null = null;
  private departing: { ground: Ground; from: Point; mat: number; started: number; done: (() => void) | null } | null = null;
  private header: HTMLElement | null = null; private fading: { el: HTMLElement; cut: number }[] = []; private blocks: { el: HTMLElement; ground: Ground }[] = []; private headerItems: HTMLElement[] = []; private chapters: HTMLAnchorElement[] = []; private lit: HTMLElement[] = [];
  private cleanup: (() => void)[] = [];
  /** The scroll position at which the last row the ball stood on has left the screen. */
  private leaves = -9e9;
  private seated: HTMLElement | null = null; private visiting = false;

  constructor(private el: StageElements, private still: boolean) {
    this.renderer = createRenderer(el.canvas, { film: true });
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || (!event.clientX && !event.clientY)) return;
      const p = this.pointer; p.tx = event.clientX; p.ty = event.clientY;
      if (!p.on) { p.x = p.tx; p.y = p.ty; p.on = true; }
    };
    addEventListener("pointermove", move, { passive: true });
    this.cleanup.push(() => removeEventListener("pointermove", move));
    const root = document.documentElement;
    root.classList.toggle("ball-on", Boolean(this.renderer));
    // With reduced motion every section keeps its own flat colour, and the ball only rests; nothing floods.
    root.classList.toggle("flow", !still);
    this.cleanup.push(() => root.classList.remove("ball-on", "flow"));
    let timer: ReturnType<typeof setTimeout>;
    const relayout = () => { clearTimeout(timer); timer = setTimeout(() => this.scan(), 80); };
    const observer = new ResizeObserver(relayout); observer.observe(document.body);
    addEventListener("resize", relayout);
    this.cleanup.push(() => { clearTimeout(timer); observer.disconnect(); removeEventListener("resize", relayout); });
  }

  start() { this.scan(); if (!this.still && !document.documentElement.classList.contains("intro")) this.intro = { kind: "drop", started: performance.now(), from: { x: 0, y: 0, r: 1 }, mat: 0 }; const loop = (now: number) => { if (!this.last || !covered()) this.frame(now); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  destroy() { cancelAnimationFrame(this.raf); clearTimeout(this.heroTimer); this.cleanup.forEach((undo) => undo()); }

  /** Flood the viewport with the next page's colour. Resolves when it is safe to swap the page. */
  depart(ground: Ground): Promise<void> {
    if (this.still) return Promise.resolve();
    window.dispatchEvent(new Event("selva:depart"));
    const from = this.last && this.last.y > -this.last.r && this.last.y < this.height + this.last.r ? { ...this.last } : { x: this.width / 2, y: this.height * 1.15, r: Math.min(this.width, this.height) * .08 };
    return new Promise((done) => { this.departing = { ground, from, mat: this.current.mat, started: performance.now(), done }; });
  }
  arrive() {
    const leaving = this.departing; this.departing = null; this.hero = null; this.el.veil.style.clipPath = none;
    this.scan();
    if (leaving && !this.still) this.intro = { kind: "travel", started: performance.now(), from: this.hold(), mat: leaving.ground.mat };
  }
  get isDeparting() { return Boolean(this.departing); }

  private current = { mat: 0 };
  private hold(): Point { return { x: this.width / 2, y: this.height / 2, r: Math.min(this.width, this.height) * .1 }; }

  /** Where an in-page link to a chapter should land: after its flood, when the word is standing. */
  chapterOffset(el: HTMLElement) { return pageTop(el) + (this.still ? 0 : (el.dataset.stop === "connect" ? .85 : 1.12) * innerHeight); }

  scan() {
    this.width = document.documentElement.clientWidth; this.height = innerHeight; const H = this.height; const W = this.width;
    this.stops = []; this.openers = []; this.rails = []; this.panels = []; this.path = null; this.key = "";
    this.header = document.querySelector(".site-header"); this.headerItems = this.header ? all("[data-tint]", this.header) : [];
    this.fading.forEach(({ el }) => { el.style.maskImage = ""; }); this.fading = this.still ? [] : all(".hero-top, .hero .word, .open > div, .panel-text, .case-object, .case-story > *, .case-part, .case-screens, .climb-last, .climb-row > div, [data-fade]").map((el) => ({ el, cut: 0 }));
    this.blocks = (this.still ? [] : all(".climb, [data-cover]")).map((el) => ({ el, ground: readGround(el) })); const scene = document.querySelector(".climb");
    this.chapters = all("[data-chapter]") as HTMLAnchorElement[]; this.lit = all(".lit");
    this.base = readGround(document.querySelector<HTMLElement>("main [data-ground]") ?? document.querySelector<HTMLElement>("[data-ground]"));
    if (this.hero && !this.hero.el.isConnected) this.hero = null;
    let previous = this.base; let changing = false; this.leaves = -9e9; // changing: the page has already taken the next project's colour
    const page = document.documentElement.scrollHeight - H;
    const push = (stop: Stop) => this.stops.push(stop);
    all("[data-stop]").forEach((el, index) => {
      const ground = readGround(el.closest<HTMLElement>("[data-ground]")); const mat = ground.mat;
      const top = pageTop(el); const seat = el.querySelector<HTMLElement>(".seat"); const kind = el.dataset.stop;
      const word = el.classList.contains("word") ? el : el.querySelector<HTMLElement>(".word") ?? undefined;
      if (index === 0 && kind !== "light" && !scene) {
        if (seat) push({ mat, from: -9e9, to: .1 * H, at: () => centre(seat), rests: Boolean(word), word, seat });
        return;
      }
      if (kind === "dot" && seat) { const t = pageTop(seat); push({ mat, from: t - .7 * H, to: t - .22 * H, at: () => centre(seat), seat }); }
      else if (kind === "art" && seat) push({ mat, from: top - .45 * H, to: top + .35 * H, at: () => centre(seat) });
      else if ((kind === "open" || kind === "connect" || kind === "next") && seat) {
        const end = top + el.offsetHeight - H; const connect = kind !== "open";
        if (this.still) { push({ mat, from: top - .6 * H, to: top + .3 * H, at: () => centre(seat), rests: !connect, word, seat }); previous = ground; return; }
        const under = kind === "next"; // It starts below the last words of the page, so the ball waits until they have moved up.
        this.openers.push({ start: top + (under ? .02 : -.02) * H, end: top + (connect ? .55 : .62) * H, ground, rise: top + .45 * H, risen: top + H,
          letters: connect ? undefined : all(".w b", el), content: connect ? el.firstElementChild as HTMLElement : undefined });
        push({ mat: previous.mat, from: top + (under ? .02 : changing ? -.03 : -.12) * H, to: top + .04 * H, at: () => this.hold(), floats: true, below: under || changing, run: under ? clamp((top + .02 * H - this.leaves) / H, .14, .34) : changing ? .38 : .5 }); changing = under;
        push({ mat, from: top + .32 * H, to: top + .4 * H, at: () => this.hold() });
        push({ mat, from: top + (connect ? .75 : .98) * H, to: end + (connect ? .12 : .2) * H, at: () => centre(seat), rests: !connect, word, seat });
        previous = ground;
      } else if (kind === "panel" && seat) {
        // Panels are sticky, so their natural position is the sum of what comes before them.
        let natural = pageTop(el.parentElement!); for (let before = el.previousElementSibling as HTMLElement | null; before; before = before.previousElementSibling as HTMLElement | null) natural += before.offsetHeight;
        const reveal = el.querySelector<HTMLElement>(".reveal"); const floor = reveal?.querySelector<HTMLElement>(".seat") ?? null;
        const last = !(el.nextElementSibling && [...el.parentElement!.children].slice([...el.parentElement!.children].indexOf(el) + 1).some((node) => node.classList.contains("panel")));
        this.panels.push({ el, reveal, open: natural + .3 * H, opened: natural + .85 * H, ground });
        push({ mat, from: natural - .2 * H, to: natural + (reveal ? .3 : last ? .15 : .4) * H, at: () => centre(seat) });
        if (reveal && floor) push({ mat, from: natural + .8 * H, to: natural + 1.35 * H, at: () => centre(floor), rests: true });
      } else if (kind === "rail" && el.children.length) {
        const rows = [...el.children] as HTMLElement[]; const tall = el.offsetHeight; const r = clamp(W * .0125, 11, 20);
        this.leaves = top + tall; this.rails.push({ el, rows, from: top - (el.closest(".case") ? 1 : .62) * H, to: top + tall - (el.closest(".case") ? 0 : .4) * H });
        push({ mat, from: Math.min(top - .42 * H, page - 2), to: top + tall - .5 * H, at: () => {
          const box = el.getBoundingClientRect(); const at = this.height * .52; let row = rows.length - 1;
          for (let i = 0; i < rows.length; i++) if (rows[i]!.getBoundingClientRect().bottom > at) { row = i; break; }
          const here = rows[row]!.getBoundingClientRect(); const next = rows[row + 1]?.getBoundingClientRect();
          const middle = here.top + here.height / 2; const travel = next && at > here.top ? ease(clamp(((at - here.top) / here.height - .72) / .28)) : 0;
          return { x: box.left + r + 2, y: next ? mix(middle, next.top + next.height / 2, travel) : middle, r };
        } });
      } else if (kind === "path") {
        if (this.still) return; // Without motion there is no line to draw, so the ball stays at the full stop it is at.
        const line = el.querySelector<SVGPathElement>("path[data-line]"); const svg = el.querySelector("svg"); if (!line || !svg) return;
        const w = el.clientWidth; const h = el.clientHeight; const narrow = W < 821;
        const xs = narrow ? [.86, .9, .1, .14, .86, .5] : [.5, .78, .2, .24, .76, .5]; const ys = [0, .17, .47, .55, .8, 1];
        let d = `M${xs[0]! * w} 0`; for (let i = 1; i < 6; i++) { const c = (ys[i]! + ys[i - 1]!) / 2 * h; d += `C${xs[i - 1]! * w} ${c} ${xs[i]! * w} ${c} ${xs[i]! * w} ${ys[i]! * h}`; }
        svg.querySelectorAll("path[data-line]").forEach((node) => node.setAttribute("d", d));
        const length = line.getTotalLength(); const points = Array.from({ length: 301 }, (_, i) => line.getPointAtLength(length * i / 300));
        this.path = { el, svg, points, height: h };
        push({ mat, from: top - .38 * H, to: top + h - .55 * H, at: () => { const point = this.tip(); const box = el.getBoundingClientRect(); return { x: box.left + point.x, y: box.top + point.y, r: clamp(this.width * .021, 16, 34) }; } });
      } else if (kind === "light") {
        const tall = el.offsetHeight; const first = index === 0;
        push({ mat, from: first ? -9e9 : top - .35 * H, to: first ? .12 * H : top + tall - .95 * H, at: () => {
          const box = el.getBoundingClientRect(); const along = clamp((scrollY - top) / this.height, 0, 1.4); const p = this.pointer;
          const drift = p.on ? { x: p.x, y: p.y } : { x: this.width * (.72 - .3 * Math.sin(along * 2.2)), y: this.height * (.34 + .2 * along) };
          return { x: drift.x, y: drift.y + (first ? -scrollY : Math.min(0, box.bottom - this.height) + Math.max(0, box.top)), r: clamp(this.width * .03, 22, 52) };
        } });
      } else if (kind === "foot" && seat) push({ mat, from: Math.max(page - .12 * H, pageTop(seat) - 1.2 * H), to: 9e9, at: () => centre(seat), rests: true, word, seat });
    });
    this.stops.forEach((stop, i) => { const before = this.stops[i - 1]; if (before && stop.from <= before.to) stop.from = before.to + 1; if (stop.to < stop.from) stop.to = stop.from; });
    this.bindHero();
  }

  /** On the first screen the four words preview their chapter: same ball, new material, new ground. */
  private bindHero() {
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!hero || hero.dataset.bound) return;
    hero.dataset.bound = "true";
    const rest = this.base; this.hero = { el: hero, from: rest, to: rest, k: 1, started: 0 };
    hero.querySelectorAll<HTMLElement>("[data-verb]").forEach((verb) => {
      const show = () => this.tint(readGround(verb)); const back = () => this.tint(rest);
      verb.addEventListener("pointerenter", show); verb.addEventListener("focus", show); verb.addEventListener("pointerleave", back); verb.addEventListener("blur", back);
    });
  }
  private tint(ground: Ground) {
    const hero = this.hero; if (!hero || hero.to.bg === ground.bg || this.still) return;
    this.hero = { ...hero, from: hero.to, to: ground, k: 0, started: performance.now() };
    clearTimeout(this.heroTimer);
    this.heroTimer = setTimeout(() => { hero.el.style.setProperty("--ink", ground.ink); hero.el.style.setProperty("--ground", ground.bg); hero.el.style.setProperty("--sheen", ground.bg === this.base.bg ? "1" : ground.mat === 2 ? ".9" : ".14"); }, 240);
  }

  private tip() {
    const path = this.path!; const y = clamp(scrollY + this.height * .5 - pageTop(path.el), 0, path.height);
    return path.points.find((point) => point.y >= y) ?? path.points[path.points.length - 1]!;
  }

  private roll(dx: number, dy: number, r: number) {
    const distance = Math.hypot(dx, dy); const angle = distance / r; if (angle < 1e-4 || angle > 3) return;
    const kx = dy / distance; const ky = dx / distance; const c = Math.cos(angle); const s = Math.sin(angle); const o = 1 - c;
    const m = [c + kx * kx * o, kx * ky * o, -ky * s, kx * ky * o, c + ky * ky * o, kx * s, ky * s, -kx * s, c]; const q = this.spin;
    this.spin = Array.from({ length: 9 }, (_, at) => { const i = Math.floor(at / 3); const j = at % 3; return q[i * 3]! * m[j]! + q[i * 3 + 1]! * m[3 + j]! + q[i * 3 + 2]! * m[6 + j]!; });
  }
  private reach(p: Point) { return Math.hypot(Math.max(p.x, this.width - p.x), Math.max(p.y, this.height - p.y)) * 1.02; }

  private frame(now: number) {
    if (!this.stops.length) return;
    const y = scrollY; const H = this.height; const pointer = this.pointer;
    pointer.x = mix(pointer.x, pointer.tx, .12); pointer.y = mix(pointer.y, pointer.ty, .12);
    if (this.hero) { if (y > .14 * H && this.hero.to.bg !== this.base.bg) this.tint(this.base); if (this.hero.k < 1) this.hero.k = clamp((now - this.hero.started) / 650); }
    /* where the ball is */
    let index = this.stops.findIndex((stop) => y <= stop.to); if (index < 0) index = this.stops.length - 1;
    const b = this.stops[index]!; const a = this.stops[Math.max(0, index - 1)]!;
    let t = y >= b.from ? 1 : clamp((y - a.to) / (b.from - a.to)); if (this.still) t = t < .5 ? 0 : 1;
    const end = b.at(); let begin = t < 1 ? a.at() : end;
    // Over a long stretch the ball never crosses the reading: it leaves with one heading and comes in with the next.
    if (t > 0 && t < 1 && (b.below || b.from - a.to > .95 * H)) {
      const gone = begin.y < -begin.r * 1.5;
      if (!gone) t = 0;
      else if (b.floats) { begin = { x: end.x, y: H + end.r * 2, r: end.r }; const run = (b.run ?? .5) * H; t = clamp((y - (b.from - run)) / run); if (t === 0) t = 1e-6; }
      else t = 1;
    }
    const e = ease(t);
    let p: Point = e < 1 ? { x: mix(begin.x, end.x, e), y: mix(begin.y, end.y, e), r: mix(begin.r, end.r, e) } : end;
    let shadow = e < 1 ? (e < .5 ? (a.rests ? (1 - e * 2) ** 2 : 0) : (b.rests ? (e * 2 - 1) ** 4 : 0)) : b.rests ? 1 : 0;
    let from = e >= 1 ? b.mat : a.mat; let to = b.mat; let blend = e >= 1 ? 0 : e;
    if (index === 0 && this.hero) { from = this.hero.from.mat; to = this.hero.to.mat; blend = easeOut(this.hero.k); }
    /* the page colour */
    let ground = this.base; let next = this.base; let f = 0;
    for (const opener of this.openers) { if (y >= opener.end) ground = opener.ground; else { if (y > opener.start) { f = clamp((y - opener.start) / (opener.end - opener.start)); next = opener.ground; } break; } }
    const scrolling = f > 0;
    if (index === 0 && this.hero && y < .14 * H) { if (this.hero.k < 1) { f = this.hero.k; ground = this.hero.from; next = this.hero.to; } else ground = this.hero.to; }
    /* a scene on the page has the ball */
    const visit: Visit | null = this.still ? null : guest.current?.(now) ?? null; let film: FilmLight | undefined;
    if (visit) { p = { x: visit.x, y: visit.y, r: visit.r }; from = visit.from; to = visit.to; blend = visit.mix; shadow = visit.shadow; film = visit.film; }
    else if (this.visiting && !guest.placed && !this.departing && !this.intro) { const r = Math.min(this.width, H) * .06; this.intro = { kind: "travel", started: now, from: { x: this.width * .5, y: -r * 1.5, r }, mat: 0 }; }
    this.visiting = Boolean(visit); if (visit) this.spin = visit.spin;
    /* arriving and leaving */
    if (this.intro) {
      const q = clamp((now - this.intro.started - (this.intro.kind === "drop" ? 250 : 60)) / (this.intro.kind === "drop" ? 1250 : 850));
      if (q >= 1 || (this.intro.kind === "drop" && index > 0)) this.intro = null;
      else if (this.intro.kind === "drop") { p = { ...p, y: p.y - (1 - bounce(q)) * H * .95 }; shadow *= q ** 6; }
      else { const s = ease(q); const start = this.intro.from; p = { x: mix(start.x, p.x, s), y: mix(start.y, p.y, s), r: mix(start.r, p.r, s) }; shadow *= s ** 4; from = this.intro.mat; blend = s; }
    }
    const veil = this.el.veil;
    if (this.departing) {
      const leaving = this.departing; const q = clamp((now - leaving.started) / 620); const hold = this.hold(); const s = ease(q);
      p = { x: mix(leaving.from.x, hold.x, s), y: mix(leaving.from.y, hold.y, s), r: mix(leaving.from.r, hold.r, s) }; shadow = 0; from = leaving.mat; to = leaving.ground.mat; blend = s;
      if (film) { const lit = film; film = Object.fromEntries((Object.keys(daylight) as (keyof FilmLight)[]).map((name) => [name, mix(lit[name], daylight[name], s)])) as FilmLight; }
      veil.style.background = leaving.ground.bg; veil.style.clipPath = `circle(${grow(q) * this.reach(p)}px at ${p.x}px ${p.y}px)`;
      if (q >= 1 && leaving.done) { leaving.done(); leaving.done = null; }
      if (q >= 1) this.roll(3, 0, p.r); // keep rolling while the next page loads
    }
    this.current = { mat: blend > .5 ? to : from };
    /* paint the page */
    const reach = grow(f) * this.reach(p); const circle = f > 0 ? `circle(${reach}px at ${p.x}px ${p.y}px)` : none;
    if (!this.still) { this.el.bg.style.background = ground.bg; this.el.flood.style.background = next.bg; this.el.flood.style.clipPath = circle; }
    for (const opener of this.openers) {
      if (opener.letters) { const q = clamp((y - opener.rise) / (opener.risen - opener.rise)); if (opener.drawn !== q) { opener.drawn = q; const count = opener.letters.length; opener.letters.forEach((letter, i) => { letter.style.transform = `translateY(${(1 - easeOut(clamp(q * 1.7 - i / count * .7))) * 115}%)`; }); } }
      if (opener.content) opener.content.style.clipPath = y >= opener.end ? "none" : scrolling && next === opener.ground ? circle : none;
    }
    let cover: Panel | undefined;
    for (const panel of this.panels) {
      const box = panel.el.getBoundingClientRect(); if (box.top < 38 && box.bottom > 38) cover = panel;
      if (!panel.reveal || this.still) continue;
      const q = clamp((y - panel.open) / (panel.opened - panel.open));
      if (q > 0 && q < 1) panel.reveal.style.clipPath = `circle(${grow(q) * this.reach(p)}px at ${p.x - box.left}px ${p.y - box.top}px)`;
      else if (panel.shown !== q) panel.reveal.style.clipPath = q >= 1 ? "none" : none;
      panel.shown = q;
    }
    if (cover && this.panels[0]!.el.parentElement!.getBoundingClientRect().bottom < 38) cover = undefined;
    for (const rail of this.rails) {
      let active: HTMLElement | null = null; if (y > rail.from && y < rail.to && !this.still) { let near = Infinity; for (const row of rail.rows) { const box = row.getBoundingClientRect(); const distance = Math.abs(box.top + box.height / 2 - p.y); if (distance < near && distance < box.height * .75 && p.x < box.left + 120) { near = distance; active = row; } } }
      if (rail.active !== active) { rail.active = active; rail.rows.forEach((row) => row.classList.toggle("on", row === active)); }
    }
    if (this.path && !this.still) this.path.svg.style.clipPath = `inset(-40px 0 ${this.path.height - this.tip().y}px 0)`;
    for (const words of this.lit) { const box = words.getBoundingClientRect(); if (box.bottom > -H && box.top < 2 * H) { words.style.setProperty("--lx", `${p.x - box.left}px`); words.style.setProperty("--ly", `${p.y - box.top}px`); } }
    const block = this.blocks.find(({ el }) => { const box = el.getBoundingClientRect(); return box.top < 38 && box.bottom > 38; });
    this.paintHeader(cover ?? (block && { ground: readGround(block.el), flood: visit?.flood }), ground, next, f, reach, p, y);
    /* a heading shows its flat full stop whenever the ball is somewhere else */
    const close = (stop: Stop, at: Point) => stop.seat && Math.hypot(at.x - p.x, at.y - p.y) < Math.max(at.r, p.r) * 2.4 ? stop.seat : null;
    const seat = visit ? null : close(b, end) ?? close(a, begin);
    if (this.seated !== seat) { this.seated?.classList.remove("taken"); seat?.classList.add("taken"); this.seated = seat; }
    /* draw */
    if (this.last && !visit) this.roll(p.x - this.last.x, p.y - this.last.y + (index > 0 ? (y - this.last.scroll) * .35 : 0), p.r);
    this.last = { ...p, scroll: y };
    if (!this.renderer) return;
    const under = this.departing ? this.departing.ground : visit ? visit.ground : cover ? cover.ground : f > .5 ? next : ground;
    const light: [number, number] = pointer.on ? [pointer.x / this.width - .5, pointer.y / H - .5] : [0, 0];
    const spin = visit?.spin ?? this.spin; const clip = visit && visit.clip > 0 && !this.departing ? `inset(0 0 ${visit.clip}px 0)` : "";
    if (this.el.canvas.style.clipPath !== clip) this.el.canvas.style.clipPath = clip;
    const key = [p.x, p.y, p.r, from, to, blend, shadow, ...light, spin[0]!, spin[4]!, ...(film ? Object.values(film) : [])].map((value) => value.toFixed(3)).join() + under.bg;
    if (key === this.key) return; this.key = key;
    const host = e < .5 ? a : b; const strength = e < 1 ? (e < .5 ? 1 - e * 2 : e * 2 - 1) : 1;
    this.renderer.draw({ ...p, from, to, mix: blend, shadow, light, ground: rgb(under.bg), ink: rgb(under.ink), spin, film, word: host.word && !visit && !this.departing ? { el: host.word, strength } : null });
  }

  private paintHeader(cover: { ground: Ground; flood?: Flood | null } | undefined, ground: Ground, next: Ground, f: number, reach: number, p: Point, y: number) {
    const header = this.header; if (!header) return; const H = this.height;
    if (this.still) { // sections keep their own colours, so read the one under the header
      const under = [...document.elementsFromPoint(this.width / 2, 40)].find((el) => el instanceof HTMLElement && el.closest("[data-ground]") && !el.closest(".site-header")) as HTMLElement | undefined;
      const here = readGround(under?.closest<HTMLElement>("[data-ground]") ?? null);
      header.style.setProperty("--veil", here.bg); header.style.setProperty("--veil-on", "1"); this.headerItems.forEach((item) => { item.style.color = here.ink; });
    } else {
      for (const item of this.headerItems) {
        let ink = cover ? cover.ground.ink : ground.ink;
        if (cover?.flood && Math.hypot(textCentre(item) - cover.flood.x, 38 - cover.flood.y) < cover.flood.reach) ink = cover.flood.ink;
        if (!cover && f > 0 && Math.hypot(textCentre(item) - p.x, 38 - p.y) < reach) ink = next.ink;
        if (item.style.color !== ink) item.style.color = ink;
      }
      const opening = this.openers.some((opener) => y > opener.start - .1 * H && y < opener.end + .45 * H);
      header.style.setProperty("--veil", ground.bg); header.style.setProperty("--veil-on", f > 0 || opening || cover || y < (this.hero ? .3 * H : 8) ? "0" : "1");
      // Where the header has no backing of its own, whatever scrolls up to it fades out just below it.
      for (const item of this.fading) {
        const box = item.el.getBoundingClientRect(); const cut = box.top < -1 || (box.top > 1 && box.top < 92 && y > 1) ? Math.round(58 - box.top) : 0; const now = box.bottom > 0 ? cut : 0;
        if (item.cut !== now) { item.cut = now; item.el.style.maskImage = now ? `linear-gradient(transparent ${now}px, #000 ${now + 34}px)` : ""; }
      }
    }
    header.classList.toggle("at-top", y < .5 * H);
    if (this.chapters.length) {
      const passed = this.openers.filter((opener) => y >= opener.end).length; const active = passed > 4 ? -1 : passed - 1;
      this.chapters.forEach((link, i) => { const on = i === active; if (link.classList.contains("on") !== on) link.classList.toggle("on", on); });
    }
  }
}
