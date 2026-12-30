import { expect, test } from "../helpers/test";

const show = (page: import("@playwright/test").Page, selector: string, top: number) => page.evaluate(([target, share]) => { const el = document.querySelector(target as string)!; window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * (share as number), behavior: "instant" }); }, [selector, top] as const);
const drawn = (page: import("@playwright/test").Page, selector: string) => page.locator(`${selector} g path`).evaluateAll((paths) => paths.filter((path) => getComputedStyle(path).visibility === "visible" && Math.abs(parseFloat(getComputedStyle(path).strokeDashoffset)) < 1).length / paths.length);

test("the board draws itself while the page scrolls, and undraws on the way back", async ({ page }) => {
  await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/);
  const languages = ".path li:nth-child(1) .drawing";
  await show(page, languages, .8); await expect.poll(() => drawn(page, languages)).toBeLessThan(.6);
  await show(page, languages, .1); await expect.poll(() => drawn(page, languages)).toBe(1);
  await show(page, languages, .8); await expect.poll(() => drawn(page, languages)).toBeLessThan(.6);
  await show(page, ".path li:nth-child(2) .drawing", 0); await expect.poll(() => drawn(page, ".path li:nth-child(2) .drawing")).toBe(1);
  await show(page, ".sketched", 0); await expect.poll(() => page.locator(".sketched").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--drawn")))).toBe(1);
  await expect(page.getByRole("img", { name: /Research Hub on a laptop and a phone/ })).toBeVisible();
});

test("the ball's chalk line never crosses the words or drawings beside it", async ({ page }) => {
  const phone = page.viewportSize()!.width < 821;
  for (const [width, height] of phone ? [[360, 740], [390, 844], [430, 932], [820, 1180]] : [[1024, 768], [1280, 640], [1440, 900], [1885, 925]]) {
    await page.setViewportSize({ width: width!, height: height! }); await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/); await expect(page.locator(".path [data-line]")).toHaveAttribute("d", /C/);
    const crossed = await page.evaluate(() => {
      const path = document.querySelector(".path")!; const origin = path.getBoundingClientRect(); const line = path.querySelector<SVGPathElement>("[data-line]")!; const length = line.getTotalLength();
      const points = Array.from({ length: 400 }, (_, i) => line.getPointAtLength(length * i / 399)).map(({ x, y }) => ({ x: x + origin.left, y: y + origin.top }));
      return [...path.querySelectorAll("li h3, li p, li .drawing, li .sketched")].filter((el) => {
        const range = document.createRange(); range.selectNodeContents(el); const box = /^(H3|P)$/.test(el.tagName) ? range.getBoundingClientRect() : el.getBoundingClientRect();
        return points.some(({ x, y }) => x > box.left - 7 && x < box.right + 7 && y > box.top - 7 && y < box.bottom + 7);
      }).map((el) => el.textContent?.slice(0, 20) || el.getAttribute("class"));
    });
    expect(crossed, `${width}x${height}`).toEqual([]);
  }
});

test("with reduced motion every drawing is already complete", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/");
  await show(page, "#journey", 0); await expect.poll(() => drawn(page, ".path li:nth-child(1) .drawing")).toBe(1);
  await show(page, ".sketched", .5); await expect.poll(() => page.locator(".sketched").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--drawn")))).toBe(1);
});

test("a strip of paper rolls out behind the two phrases and keeps their words readable", async ({ page }) => {
  await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/);
  const phrases = page.locator(".say .noted"); await expect(phrases).toHaveText(["learning continuously", "sharing knowledge"]);
  const out = () => phrases.evaluateAll((all) => all.map((el) => Number(getComputedStyle(el).getPropertyValue("--drawn"))));
  await show(page, ".say", 1); await expect.poll(async () => Math.max(...await out())).toBeLessThan(.2);
  await show(page, ".say", .15); await expect.poll(out).toEqual([1, 1]);
  // The strip must not cover the comma that follows the first phrase.
  const spill = await phrases.first().evaluate((el) => (el.querySelector("i")!.getBoundingClientRect().right - el.getBoundingClientRect().right) / parseFloat(getComputedStyle(el).fontSize)); expect(spill).toBeLessThan(.08);
  await page.emulateMedia({ reducedMotion: "reduce" }); await show(page, ".say", 1); await expect.poll(out).toEqual([1, 1]);
});
