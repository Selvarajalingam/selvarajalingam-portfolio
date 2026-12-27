import { describe, expect, it } from "vitest";
import { planetFor } from "@/components/intro/film";

describe("intro film framing", () => {
  it.each([[1920, 925], [3440, 1440], [2560, 1080], [1366, 625], [1440, 900], [844, 390], [768, 1024], [390, 844]])("keeps the planet's top edge below the upper bar at %i×%i", (width, height) => {
    const { y, r } = planetFor(width, height);
    // It rises by 5% of the height during the shot; the bar covers the top 9.5%.
    const top = (y - r) / height - .05;
    expect(top).toBeGreaterThan(.25); expect(top).toBeLessThan(.4);
    // Wide enough to read as a planet rather than a ball.
    expect(r * 2).toBeGreaterThan(width);
  });
});
