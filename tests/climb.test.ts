import { describe, expect, it } from "vitest";
import { about } from "@/lib/content/about";
import { beatHeight, end, fallAt, finale, score, screens, steps } from "@/components/experience/score";
import { planetAt } from "@/components/experience/climb-scene";

describe("the climb", () => {
  it("shows a year only on the milestones, with a blank step for every year between them", () => {
    expect(steps.slice(1).map(({ year }) => year ?? "")).toEqual(["2020", "", "", "", "2024", "2024", "", "2026"]);
    for (const { slug, year } of about.timeline) expect(steps.find((step) => step.slug === slug)?.year).toBe(year);
    expect(steps.filter((step) => step.slug)).toHaveLength(about.timeline.length);
  });
  it("lands on each step before leaving it, then plays the ending", () => {
    score.forEach(({ on, off }, i) => { expect(off).toBeGreaterThan(on); if (i) expect(on).toBeGreaterThan(score[i - 1]!.off); });
    expect(finale).toBeGreaterThan(score.at(-1)!.off); expect(end).toBeGreaterThan(finale); expect(screens).toBeCloseTo(end * beatHeight + 1, 2);
  });
  it("lets the ball balance, tip and fall, reaching the middle exactly as the ending starts", () => {
    const still = fallAt(score.at(-1)!.off); expect([still.x, still.y, still.lean]).toEqual([0, 0, 0]);
    let before = still;
    for (let beat = score.at(-1)!.off; beat <= finale + .5; beat += .01) { const now = fallAt(beat); expect(now.x).toBeGreaterThanOrEqual(before.x); expect(now.y).toBeGreaterThanOrEqual(before.y); expect(now.y - before.y).toBeLessThan(.15); before = now; }
    const start = fallAt(finale); expect(Math.abs(start.short.x)).toBeLessThan(.01); expect(Math.abs(start.short.y)).toBeLessThan(.01);
    expect(start.y).toBeGreaterThan(.9);
  });
  it.each([[1920, 925], [2560, 1080], [1366, 625], [1440, 900], [1280, 640]])("keeps the milestones on the planet, below its bright edge, at %i×%i", (width, height) => {
    const { r, top } = planetAt(width, height);
    // The row is 14vw in from each side; its text ends about 3vw before that. Its first line starts at least 140px above the bottom.
    const edge = top + r - Math.sqrt(r ** 2 - (width * .34) ** 2);
    expect(edge).toBeLessThan(height - Math.min(76, Math.max(30, height * .07)) - 90);
  });
});
