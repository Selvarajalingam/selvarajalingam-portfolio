import { expect, test } from "../helpers/test";

const show = (page: import("@playwright/test").Page, selector: string, top: number) => page.evaluate(([target, share]) => { const el = document.querySelector(target as string)!; window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * (share as number), behavior: "instant" }); }, [selector, top] as const);
/** What a canvas shows right now, as a short fingerprint. */
const picture = (page: import("@playwright/test").Page, selector: string) => page.locator(`${selector} canvas`).first().evaluate((el) => { const canvas = el as HTMLCanvasElement; const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width || 1, canvas.height || 1); let sum = 0; for (let i = 0; i < data.length; i += 404) sum = (sum * 31 + data[i]! + data[i + 3]!) % 1e9; return sum; });

test("the objects move with the scroll and go back the same way", async ({ page }) => {
  await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/);
  await show(page, ".obj-books", .8); await expect(page.locator(".obj-books")).toHaveClass(/live/); await page.waitForTimeout(900); const early = await picture(page, ".obj-books");
  await show(page, ".obj-books", .1); await page.waitForTimeout(900); expect(await picture(page, ".obj-books")).not.toBe(early);
  await show(page, ".obj-books", .8); await expect.poll(() => picture(page, ".obj-books")).toBe(early);
  const on = () => page.locator(".screens").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--on")));
  await show(page, ".screens", .85); await expect.poll(on).toBeLessThan(.1); await show(page, ".screens", 0); await expect.poll(on).toBe(1);
  await expect(page.getByRole("img", { name: "Research Hub on a laptop and a phone", exact: true })).toBeVisible();
});

test("the cradle swings by itself once it is let go, then comes to rest", async ({ page }) => {
  await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/); await show(page, ".obj-cradle", .2); await expect(page.locator(".obj-cradle")).toHaveClass(/live/);
  const seen = new Set<number>(); for (let i = 0; i < 12; i++) { seen.add(await picture(page, ".obj-cradle")); await page.waitForTimeout(110); } expect(seen.size).toBeGreaterThan(3);
  await page.waitForTimeout(8000); const rest = await picture(page, ".obj-cradle"); await page.waitForTimeout(600); expect(await picture(page, ".obj-cradle")).toBe(rest);
});

test("the ball's chalk line never crosses the words or objects beside it", async ({ page }) => {
  const phone = page.viewportSize()!.width < 821;
  for (const [width, height] of phone ? [[360, 740], [390, 844], [430, 932], [820, 1180]] : [[1024, 768], [1280, 640], [1440, 900], [1885, 925]]) {
    await page.setViewportSize({ width: width!, height: height! }); await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/); await expect(page.locator(".path [data-line]")).toHaveAttribute("d", /C/);
    const crossed = await page.evaluate(() => {
      const path = document.querySelector(".path")!; const origin = path.getBoundingClientRect(); const line = path.querySelector<SVGPathElement>("[data-line]")!; const length = line.getTotalLength();
      const points = Array.from({ length: 400 }, (_, i) => line.getPointAtLength(length * i / 399)).map(({ x, y }) => ({ x: x + origin.left, y: y + origin.top }));
      // The pictures reach past the object to hold its soft shadow; the line may cross that, never the object.
      const solid = (el: Element) => { const { left, top, width, height } = el.getBoundingClientRect(); const [a, b, c, d] = el.classList.contains("obj-books") ? [.03, .1, .85, .95] : el.classList.contains("obj-cradle") ? [.07, .08, .93, .9] : [0, 0, 1, 1]; return new DOMRect(left + width * a!, top + height * b!, width * (c! - a!), height * (d! - b!)); };
      return [...path.querySelectorAll("li h3, li p, li .obj")].filter((el) => {
        const range = document.createRange(); range.selectNodeContents(el); const box = /^(H3|P)$/.test(el.tagName) ? range.getBoundingClientRect() : solid(el);
        return points.some(({ x, y }) => x > box.left - 7 && x < box.right + 7 && y > box.top - 7 && y < box.bottom + 7);
      }).map((el) => el.textContent?.slice(0, 20) || el.getAttribute("class"));
    });
    expect(crossed, `${width}x${height}`).toEqual([]);
  }
});

test("with reduced motion the finished objects are simply there, and the ball keeps off them", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/");
  for (const name of ["Three cloth-bound books: Python, Java and C", "Five chalk balls hanging side by side in a steel frame", "Research Hub on a laptop and a phone"]) { const image = page.getByRole("img", { name, exact: true }); await image.scrollIntoViewIfNeeded(); await expect(image).toBeVisible(); await expect(image).toHaveCSS("opacity", "1"); }
  await expect(page.locator(".obj.live")).toHaveCount(0);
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
