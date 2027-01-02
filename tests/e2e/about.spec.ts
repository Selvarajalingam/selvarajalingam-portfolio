import type { Page } from "@playwright/test";
import { expect, test } from "../helpers/test";

const top = (page: Page, selector: string) => page.evaluate((target) => document.querySelector(target)!.getBoundingClientRect().top + scrollY, selector);
const go = (page: Page, y: number) => page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
async function open(page: Page) { await page.goto("/about"); await expect(page.locator("html")).toHaveClass(/flow/); await expect(page.locator(".about")).toHaveClass(/ready/); }

test("the title is lit as solid letters and stays a real heading", async ({ page }) => {
  await open(page); await expect(page.locator(".ab-hero")).toHaveClass(/solid/);
  await expect(page.getByRole("heading", { level: 1, name: "Curiosity, put into practice." })).toHaveCount(1);
});

test("the statements light up one at a time, in both directions", async ({ page }) => {
  await open(page); const start = await top(page, ".ab-you"); const lit = page.locator(".ab-says p.on"); const travel = await page.evaluate(() => document.querySelector<HTMLElement>(".ab-you")!.offsetHeight - innerHeight);
  for (const [along, line] of [[.1, /curriculum/], [.5, /practise/], [.95, /using it/], [.1, /curriculum/]] as const) { await go(page, start + travel * along); await expect(lit).toHaveText(line); }
});

test("the toolkit lights the tools of one project, by scrolling and by choosing", async ({ page }) => {
  await open(page); const start = await top(page, ".ab-kit"); const travel = await page.evaluate(() => document.querySelector<HTMLElement>(".ab-kit")!.offsetHeight - innerHeight);
  const chosen = page.locator('.kit-list [aria-pressed="true"]'); const lit = page.locator(".kit-wall li.in button");
  await go(page, start + 5); await expect(chosen).toHaveText("Everything I use");
  await go(page, start + travel * .3); await expect(chosen).toHaveText("Research Hub"); await expect(lit).toHaveText(["TypeScript", "Next.js", "Tailwind CSS", "PostgreSQL", "Prisma", "MinIO"]);
  await page.getByRole("button", { name: "WaterBuddy", exact: true }).click(); await expect(chosen).toHaveText("WaterBuddy"); await expect(lit).toHaveText(["Python"]);
  await page.getByRole("button", { name: "Docker", exact: true }).click(); await expect(page.locator(".kit-note")).toHaveText("Docker. Applied. Alumni Connect project stack");
  // Nothing on this screen may fall outside it.
  expect(await page.evaluate(() => document.querySelector(".kit-low")!.getBoundingClientRect().bottom <= document.querySelector(".kit-pin")!.getBoundingClientRect().bottom)).toBe(true);
});

test("the ball never crosses the pictures and rolls to the last word on its own line, however fast the scroll", async ({ page }) => {
  await page.addInitScript(() => {
    const log: { over: boolean; off: number }[] = []; (window as unknown as { log: typeof log }).log = log; const original = WebGLRenderingContext.prototype.uniform2f;
    WebGLRenderingContext.prototype.uniform2f = function (where, x, y) {
      const canvas = this.canvas as HTMLCanvasElement; const seat = document.querySelector(".ab-resume .seat")?.getBoundingClientRect(); const pictures = document.querySelector(".ab-beyond")?.getBoundingClientRect();
      if (canvas.className === "stage-ball" && x > 0 && y !== 0 && seat && pictures) {
        const scale = canvas.height / innerHeight; const left = x / scale; const from = innerHeight - y / scale; const seen = left > 0 && left < innerWidth && from > 0 && from < innerHeight;
        if (seen) log.push({ over: from > pictures.top && from < pictures.bottom, off: seat.top < innerHeight * 1.2 && pictures.bottom < innerHeight ? Math.abs(from - seat.top - seat.height / 2) : 0 });
      }
      return original.call(this, where, x, y);
    };
  });
  await open(page); const height = page.viewportSize()!.height; const end = await top(page, ".ab-resume .seat");
  for (const share of [2.4, 1.6, 1.1, .5, 1.6, .3, .9, .6, 1.2, .4, .75, .68, .5]) { await go(page, end - share * height); await page.waitForTimeout(180); }
  await expect(page.locator(".ab-resume .seat")).toHaveClass(/taken/);
  const log = await page.evaluate(() => (window as unknown as { log: { over: boolean; off: number }[] }).log);
  expect(log.length).toBeGreaterThan(5); expect(log.filter(({ over }) => over)).toEqual([]); expect(Math.max(...log.map(({ off }) => off))).toBeLessThan(2);
});

test("pictures and words fade out below the header instead of running through it", async ({ page }) => {
  await open(page);
  for (const selector of [".ab-beyond article", ".kit-wall", ".ab-says"]) {
    await go(page, await page.evaluate((target) => { const pin = document.querySelector(target)!.closest(".ab-pin")!; const section = pin.parentElement!; return section.getBoundingClientRect().bottom + scrollY - innerHeight + 260; }, selector));
    await expect.poll(() => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().bottom < 40 || getComputedStyle(el).maskImage.includes("gradient") || el.getBoundingClientRect().top > 92), { message: selector }).toBe(true);
  }
});

test("the objects play as the ball reaches them", async ({ page }) => {
  await open(page); await go(page, await top(page, ".ab-beyond")); await expect(page.locator(".ab-beyond article.live")).toHaveCount(3);
});

test("with reduced motion everything is complete and nothing is pinned", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/about"); await expect(page.locator(".about")).toHaveClass(/ready/);
  await expect(page.locator(".ab-pin").first()).toHaveCSS("position", "relative"); await expect(page.locator(".ab-says p").last()).toHaveCSS("color", "rgb(241, 244, 239)"); await expect(page.locator(".ab-beyond article.live")).toHaveCount(0);
  for (const name of ["A white football", "A black lacquer bowl, red and gold inside", "A camera lens"]) { const picture = page.getByRole("img", { name }); await picture.scrollIntoViewIfNeeded(); await expect(picture).toBeVisible(); }
  await page.getByRole("button", { name: "Hearth", exact: true }).click(); await expect(page.locator(".kit-wall li.in button")).toHaveText(["TypeScript", "React", "Tailwind CSS", "PostgreSQL", "Vercel"]);
});

test("without WebGL the title is plain text", async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) { return type.startsWith("webgl") ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest); } as typeof original; });
  await page.goto("/about"); await expect(page.locator(".about")).toHaveClass(/ready/); await expect(page.locator("h1")).toHaveCSS("opacity", "1"); await expect(page.locator(".ab-hero")).not.toHaveClass(/solid/);
});

test("the portrait stands beside the words and never under them or the header", async ({ page }) => {
  const phone = page.viewportSize()!.width < 821;
  for (const [width, height] of phone ? [[320, 640], [390, 844], [820, 1180]] : [[1024, 768], [1280, 640], [1885, 925]]) {
    await page.setViewportSize({ width: width!, height: height! }); await open(page); await go(page, await top(page, ".ab-you") + 20);
    const portrait = page.getByRole("img", { name: /^Selvarajalingam/ }); await expect(portrait).toBeInViewport(); await expect(portrait).toHaveCSS("filter", "brightness(1)");
    const overlap = await page.evaluate(() => { const box = document.querySelector(".ab-portrait img")!.getBoundingClientRect(); return [...document.querySelectorAll(".ab-says p")].some((line) => { const range = document.createRange(); range.selectNodeContents(line); const text = range.getBoundingClientRect(); return text.left < box.right && text.top < box.bottom; }); });
    expect(overlap, `${width}x${height}`).toBe(false); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("a study title never runs into the words beside it", async ({ page }) => {
  await open(page);
  for (let i = 0; i < 4; i++) {
    const row = page.locator(".ab-study li").nth(i); await row.evaluate((el) => { const box = el.getBoundingClientRect(); window.scrollTo({ top: box.top + scrollY - innerHeight / 2 + box.height / 2, behavior: "instant" }); }); await expect(row).toHaveClass(/on/);
    await expect.poll(() => row.evaluate((el) => { const range = document.createRange(); range.selectNodeContents(el.querySelector("b")!); return range.getBoundingClientRect().right <= el.querySelector("p")!.getBoundingClientRect().left; })).toBe(true);
  }
});
