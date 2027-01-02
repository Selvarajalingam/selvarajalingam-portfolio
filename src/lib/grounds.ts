/** Page colours. Each ground pairs a flat background and ink with the ball material that belongs to it. */
export type Material = 0 | 1 | 2 | 3 | 4;
export type Ground = { bg: string; ink: string; mat: Material };

export const grounds = {
  silver: { bg: "#cfd1d4", ink: "#080808", mat: 0 }, // red lacquer with gold dust
  board: { bg: "#14312a", ink: "#f1f4ef", mat: 1 }, // chalk: teach
  steel: { bg: "#e8eaec", ink: "#080808", mat: 2 }, // polished steel: build
  lacquer: { bg: "#92000f", ink: "#ffffff", mat: 3 }, // black lacquer: create
  night: { bg: "#000000", ink: "#ffffff", mat: 4 }, // light: innovate
} as const satisfies Record<string, Ground>;
export type GroundName = keyof typeof grounds;

/** Every project keeps one colour: on the homepage panel, on its own page and in every transition that leads to it. */
export const projectGrounds: Record<string, Ground & { deep: string }> = {
  "research-hub": { bg: "#5a0b5c", ink: "#ffffff", mat: 2, deep: "#34033a" },
  "alumni-connect": { bg: "#143f6b", ink: "#ffffff", mat: 2, deep: "#08233f" },
  hearth: { bg: "#a7b8a1", ink: "#10241a", mat: 2, deep: "#8fa388" },
  waterbuddy: { bg: "#c3e6f1", ink: "#062b3a", mat: 2, deep: "#a5d6e6" },
  "career-crafter": { bg: "#35221a", ink: "#ffffff", mat: 2, deep: "#20130d" },
  "full-stack-todo": { bg: "#f2c14b", ink: "#080808", mat: 2, deep: "#e0ab2c" },
  "duo-chat": { bg: "#0c4f4c", ink: "#ffffff", mat: 2, deep: "#06312f" },
  "sentiment-analysis": { bg: "#eebfb6", ink: "#080808", mat: 2, deep: "#e0a499" },
  "phishing-detection": { bg: "#15171b", ink: "#ffffff", mat: 2, deep: "#08090b" },
  "diwali-sales-analysis": { bg: "#98340a", ink: "#ffffff", mat: 2, deep: "#6b2204" },
};

export function projectGround(slug: string): Ground { return projectGrounds[slug] ?? grounds.steel; }

/** The colour a destination opens on, so the page transition can flood with it before the page arrives. */
export function groundForPath(path: string): Ground {
  if (path.startsWith("/work/")) return projectGround(path.slice(6));
  if (path === "/work") return grounds.steel;
  if (path === "/about") return grounds.board;
  if (path === "/services" || path.startsWith("/ventures")) return grounds.lacquer;
  if (path.startsWith("/lab")) return grounds.night;
  return grounds.silver;
}

export function groundProps(ground: Ground) {
  return { "data-ground": "", "data-bg": ground.bg, "data-ink": ground.ink, "data-mat": ground.mat, style: { "--ground": ground.bg, "--ink": ground.ink } as React.CSSProperties };
}
