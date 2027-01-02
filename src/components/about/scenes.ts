import { guest, type Visit } from "@/components/ball/guest";
import { daylight } from "@/components/ball/renderer";
import { loadFrames } from "@/lib/frames";
import { grounds, type Ground } from "@/lib/grounds";
import { createRelief } from "./relief";

type Point = { x: number; y: number; r: number };
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const middle = (el: Element): Point => { const box = el.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: Math.max(1, box.width / 2) }; };

/**
 * Everything that moves on the About page. All of it follows the scroll position, forwards and backwards.
 * The ball is always at exactly one place on the page; when that place changes, it hops there.
 */
export function runScenes(root: HTMLElement, still: boolean) {
  const all = <T extends HTMLElement>(selector: string, within: ParentNode = root) => [...within.querySelectorAll<T>(selector)];
  const one = <T extends HTMLElement>(selector: string, within: ParentNode = root) => within.querySelector<T>(selector)!;
  const cleanup: (() => void)[] = [];
  const on = <E extends Event>(target: EventTarget, type: string, run: (event: E) => void) => { target.addEventListener(type, run as EventListener, { passive: true }); cleanup.push(() => target.removeEventListener(type, run as EventListener)); };
  root.classList.add("ready"); cleanup.push(() => root.classList.remove("ready"));

  /* The opening: one lamp over solid letters */
  const hero = one(".ab-hero"); const title = one("h1", hero); const titleSeat = one(".seat", title); const sheet = one<HTMLCanvasElement>("canvas", hero);
  const relief = createRelief(sheet, title, titleSeat); const born = performance.now();
  const pointer = { x: .5, y: .5, tx: .5, ty: .5, on: 0 }; const lamp = { x: -.25, y: -.2, z: .3 };
  on<PointerEvent>(window, "pointermove", (event) => { if (event.pointerType === "touch") return; pointer.tx = event.clientX / innerWidth; pointer.ty = event.clientY / innerHeight; pointer.on = 1; });
  if (relief) {
    hero.classList.add("solid"); relief.layout(); void document.fonts.ready.then(() => { if (live) relief.layout(); });
    let timer: ReturnType<typeof setTimeout>; on(window, "resize", () => { clearTimeout(timer); timer = setTimeout(() => { relief.layout(); if (still) light(performance.now()); }, 120); });
    on(sheet, "webglcontextlost", () => hero.classList.remove("solid")); cleanup.push(() => { clearTimeout(timer); hero.classList.remove("solid"); relief.destroy(); });
  }
  function light(now: number) {
    if (!relief || hero.getBoundingClientRect().bottom < 0) return;
    pointer.x = mix(pointer.x, pointer.tx, .07); pointer.y = mix(pointer.y, pointer.ty, .07);
    // It rises from the lower left and rests high on the left; after that it follows the pointer a little and the scroll a lot.
    const up = still ? 1 : ease(clamp((now - born - 250) / 1900)); const away = clamp(scrollY / innerHeight); const pull = still ? 1 : .12;
    lamp.x = mix(lamp.x, mix(-.5, 0, up) + (pointer.x - .5) * .5 * pointer.on + away * .95, pull);
    lamp.y = mix(lamp.y, mix(.7, -.1, up) + (pointer.y - .5) * .42 * pointer.on + away * .3, pull);
    lamp.z = mix(lamp.z, mix(.05, .33, up), pull);
    relief.draw(lamp, up, still ? 1 : clamp((now - born - 1500) / 400));
  }

  /* You: one statement at a time, and the light on the portrait goes with it */
  const you = one(".ab-you"); const portrait = one(".ab-portrait"); const says = all(".ab-says p"); const saySeats = says.map((line) => one(".seat", line)); let said = -1;
  function speak() {
    const box = you.getBoundingClientRect(); if (box.top > 1.5 * innerHeight || box.bottom < -innerHeight) return;
    const along = clamp(-box.top / (box.height - innerHeight)); const next = Math.min(says.length - 1, Math.floor(along * 3.15));
    if (next !== said) { said = next; says.forEach((line, i) => line.classList.toggle("on", i === said)); }
    // The lamp comes up on him as the section arrives.
    portrait.style.setProperty("--lit", still ? "1" : (.3 + .7 * ease(clamp(1.12 - box.top / innerHeight))).toFixed(3));
    portrait.style.setProperty("--lx", `${(24 + 46 * along + (pointer.x - .5) * 14 * pointer.on).toFixed(1)}%`); portrait.style.setProperty("--ly", `${(26 + 16 * Math.sin(along * 3)).toFixed(1)}%`);
  }

  /* Study: the line in the middle of the screen grows */
  const study = one(".ab-study"); const rows = all(".ab-study li"); let row = -1;
  function read() {
    let near = Infinity; let next = 0;
    rows.forEach((line, i) => { const box = line.getBoundingClientRect(); const distance = Math.abs(box.top + box.height / 2 - innerHeight * .5); if (distance < near) { near = distance; next = i; } });
    if (next !== row) { row = next; rows.forEach((line, i) => line.classList.toggle("on", i === row)); }
  }

  /* Toolkit: one project at a time, by scrolling or by choosing */
  const kit = one(".ab-kit"); const pin = one(".kit-pin", kit); const under = one(".kit-under", kit); const over = one(".kit-over", kit); const choices = all<HTMLButtonElement>(".kit-list button", kit); const skills = all(".kit-wall li", kit); const arts = all("[data-art]", kit); const note = one(".kit-note", kit); const legend = note.textContent;
  let picked = 0; let step = 0; let flood: Animation | null = null;
  const bullet = (choice: HTMLElement): Point => { const box = choice.getBoundingClientRect(); return { x: box.left + 13, y: box.top + box.height / 2, r: clamp(innerWidth * .0085, 9, 15) }; };
  const rest = () => { note.textContent = picked ? "" : legend; };
  function pick(index: number) {
    if (index === picked) return; picked = index;
    const choice = choices[index]!; const { slug, bg, ink } = choice.dataset; const box = pin.getBoundingClientRect(); const from = bullet(choice); const x = from.x - box.left; const y = from.y - box.top;
    // The colour spreads from where the ball lands, like every other change of colour on the site.
    flood?.cancel(); under.style.background = pin.dataset.bg!; over.style.background = bg!;
    if (!still) flood = over.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(box.width, box.height)}px at ${x}px ${y}px)` }], { duration: 950, easing: "cubic-bezier(.5,0,.15,1)" });
    pin.dataset.bg = bg; pin.dataset.ink = ink; pin.style.setProperty("--ink", ink!); pin.style.setProperty("--ground", bg!);
    pin.classList.toggle("some", index > 0); choices.forEach((other, i) => other.setAttribute("aria-pressed", String(i === index)));
    skills.forEach((skill) => skill.classList.toggle("in", skill.dataset.in!.split(" ").includes(slug!))); arts.forEach((art) => art.classList.toggle("on", art.dataset.art === slug)); rest();
  }
  choices.forEach((choice, i) => on(choice, "click", () => pick(i)));
  skills.forEach((skill) => { const name = one("button", skill); const show = () => { note.textContent = name.dataset.note!; }; for (const type of ["pointerenter", "focus", "click"]) on(name, type, show); for (const type of ["pointerleave", "blur"]) on(name, type, rest); });
  function choose() {
    const box = kit.getBoundingClientRect(); if (box.top > innerHeight || box.bottom < 0) return;
    const next = Math.min(choices.length - 1, Math.floor(clamp(-box.top / (box.height - innerHeight)) * (choices.length + .15))); if (next !== step) { step = next; pick(step); }
  }

  /* Beyond work: the chalk ball rolls in and becomes each object */
  const beyond = one(".ab-beyond"); const reels = all("article", beyond).map((el) => ({ el, canvas: one<HTMLCanvasElement>("canvas", el), images: [] as HTMLImageElement[], at: 0, shown: -1 })); let live = true;
  async function load(reel: (typeof reels)[number]) {
    try {
      const { images, free } = await loadFrames(`/assets/about/${reel.el.dataset.object}.bin`); cleanup.push(free); if (!live) free();
      if (live) { reel.images = images; roll(reel, true); reel.el.classList.add("live"); }
    } catch { /* The finished picture stays. */ }
  }
  function roll(reel: (typeof reels)[number], at_once = false) {
    const index = reels.indexOf(reel); const box = beyond.getBoundingClientRect(); const H = innerHeight; const stacked = innerWidth < 821;
    const goal = stacked ? clamp((H * .62 - reel.el.getBoundingClientRect().top) / (H * .62)) : clamp((clamp(-box.top / (box.height - H) + .06) - index * .27) / .37);
    reel.at = at_once || Math.abs(goal - reel.at) < .002 ? goal : reel.at + (goal - reel.at) * .14; reel.el.style.setProperty("--shown", ease(clamp(reel.at * 2 - .4)).toFixed(3));
    const want = Math.round(reel.at * (reel.images.length - 1)); const image = reel.images[want]; if (image && want !== reel.shown) { reel.canvas.getContext("2d")!.drawImage(image, 0, 0, reel.canvas.width, reel.canvas.height); reel.shown = want; }
  }
  if (!still) { const near = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) { near.disconnect(); reels.forEach((reel) => void load(reel)); } }, { rootMargin: "200% 0px" }); near.observe(beyond); cleanup.push(() => { near.disconnect(); reels.forEach(({ el }) => el.classList.remove("live")); }); }

  /* The ball */
  const lastSeat = one(".ab-resume .seat"); const seats = [titleSeat, ...saySeats, lastSeat];
  let ball: Point | null = null; let place = ""; let hop: { from: Point; scroll: number; started: number; mat: number } | null = null; let mat = 1; let along = 0; let before = 0; let spin = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function turn(dx: number, dy: number, r: number) {
    const distance = Math.hypot(dx, dy); const angle = distance / r; if (angle < 1e-4 || angle > 3) return;
    const x = dy / distance; const y = dx / distance; const c = Math.cos(angle); const s = Math.sin(angle); const o = 1 - c; const m = [c + x * x * o, x * y * o, -y * s, x * y * o, c + y * y * o, x * s, y * s, -x * s, c]; const q = spin;
    spin = Array.from({ length: 9 }, (_, at) => { const i = Math.floor(at / 3); const j = at % 3; return q[i * 3]! * m[j]! + q[i * 3 + 1]! * m[3 + j]! + q[i * 3 + 2]! * m[6 + j]!; });
  }
  const take = (seat: HTMLElement | null) => seats.forEach((other) => other.classList.toggle("taken", other === seat));
  const hand = (point: Point, from: number, to: number, blend: number, bg: string): Visit => ({ ...point, from, to, mix: blend, shadow: 0, ground: { bg, ink: grounds.board.ink, mat: to as Ground["mat"] }, spin, film: daylight, clip: 0, flood: null });
  function visit(now: number): Visit | null {
    const H = innerHeight; const end = middle(lastSeat);
    if (end.y < H * 1.25) {
      // It left to the right with the last object, so it rolls back in from there, on the line the last word stands on.
      // Its height is always the word's; only the way along the line takes time, so a fast scroll still sees it roll, never fall.
      const back = clamp((H * 1.02 - end.y) / (H * .32)); const outside = innerWidth + end.r * 2; const goal = mix(outside, end.x, 1 - (1 - back) ** 2); take(lastSeat);
      if (place !== "end") along = end.y < H * .2 ? goal : outside; const was = along; along = Math.abs(goal - along) < .4 ? goal : along + (goal - along) * .16; turn(along - was, 0, end.r);
      place = "end"; hop = null; mat = 1; ball = null; before = scrollY;
      return back >= 1 && along === goal ? null : hand({ ...end, x: along }, 1, 1, 0, grounds.board.bg);
    }
    if (place === "end") place = "";
    let key: string; let to: Point; let seat: HTMLElement | null = null; let material = 1; let bg: string = grounds.board.bg;
    if (you.getBoundingClientRect().top > H * .42) { key = "title"; seat = titleSeat; to = middle(seat); }
    else if (study.getBoundingClientRect().top > H * .5) { key = `say ${said}`; seat = saySeats[Math.max(0, said)]!; to = middle(seat); }
    else if (kit.getBoundingClientRect().top > H * .45) { key = `row ${row}`; const box = rows[Math.max(0, row)]!.getBoundingClientRect(); to = { x: box.left + clamp(innerWidth * .014, 14, 26), y: box.top + box.height / 2, r: clamp(innerWidth * .0115, 12, 22) }; }
    else { key = `kit ${picked}`; const choice = choices[picked]!; to = bullet(choice); material = Number(choice.dataset.mat); bg = choice.dataset.bg!; }
    if (key !== place) { if (place && ball) hop = { from: ball, scroll: before, started: now, mat }; place = key; }
    let point = to; let blend = 0; let from = material; mat = material;
    if (hop) {
      const start = { ...hop.from, y: hop.from.y - (scrollY - hop.scroll) }; const far = Math.hypot(to.x - start.x, to.y - start.y); const t = clamp((now - hop.started) / clamp(far * 1.1, 480, 900));
      if (t >= 1) hop = null; else { const e = ease(t); point = { x: mix(start.x, to.x, e), y: mix(start.y, to.y, e) - Math.sin(Math.PI * t) * Math.min(90, far * .18), r: mix(start.r, to.r, e) }; from = hop.mat; blend = e; }
    }
    take(hop ? null : seat); if (ball) turn(point.x - ball.x, point.y - ball.y + (scrollY - before) * .3, point.r); before = scrollY; ball = point;
    return hand(point, from, material, blend, bg);
  }

  let raf = 0; let last = born; let slow = 0;
  function frame(now: number) {
    // A computer that cannot light the letters in time gets fewer pixels, not fewer frames.
    if (relief && now - born < 2600 && now - born > 400 && now - last > 42 && ++slow === 12) relief.ease(); last = now;
    light(now); speak(); read(); choose(); if (beyond.getBoundingClientRect().top < 1.5 * innerHeight) reels.forEach((reel) => roll(reel)); raf = requestAnimationFrame(frame);
  }
  if (still) light(born); else { guest.current = visit; guest.placed = true; raf = requestAnimationFrame(frame); }
  return () => { live = false; cancelAnimationFrame(raf); flood?.cancel(); if (guest.current === visit) { guest.current = null; guest.placed = false; } cleanup.forEach((undo) => undo()); };
}
