import { expect, test, type Page } from "@playwright/test";

const html = (page: Page) => page.locator("html");
const film = (page: Page) => page.locator(".intro-film");
const arrived = async (page: Page) => {
  await expect(film(page)).toBeHidden({ timeout: 20_000 });
  await expect(html(page)).not.toHaveClass(/intro(?!-land)/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => [...document.body.children].some((el) => (el as HTMLElement).inert))).toBe(false);
};

test("the homepage opens with the film, which hands over to the live page and does not repeat", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(html(page)).toHaveClass(/\bintro\b/); await expect(film(page)).toBeVisible();
  await expect(page.locator("main")).toHaveJSProperty("inert", true);
  await arrived(page);
  await expect(page.locator(".hero h1")).toHaveCSS("opacity", "1");
  await page.mouse.wheel(0, 1200); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await page.reload(); await expect(html(page)).toHaveClass(/flow/);
  await expect(film(page)).toBeHidden();
  await page.goto("/?intro"); await expect(film(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test("the film has no skip button, and Escape jumps to the landing", async ({ page }) => {
  await page.goto("/?intro"); await expect(film(page)).toBeVisible();
  await expect(film(page).locator("button, a")).toHaveCount(0);
  await expect.poll(() => page.locator(".film-camera canvas").evaluate((el) => (el as HTMLCanvasElement).width)).toBeGreaterThan(300);
  await page.keyboard.press("Escape");
  // The landing itself still plays, so the page never just cuts in.
  await expect(html(page)).toHaveClass(/intro-land/); await arrived(page);
  await page.getByRole("link", { name: "All ten projects" }).click(); await expect(page).toHaveURL("/work");
  await expect(html(page)).not.toHaveClass(/intro/);
});

test("other pages, deep links and reduced motion never meet the film", async ({ page }) => {
  for (const path of ["/work", "/#create"]) { await page.goto(path); await expect(html(page)).not.toHaveClass(/intro/); await expect(film(page)).toBeHidden(); }
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/about"); await page.goto("/");
  await expect(html(page)).not.toHaveClass(/intro/); await expect(film(page)).toBeHidden();
});

test("the site still opens when WebGL or the film's code is unavailable", async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) { return type.startsWith("webgl") ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest); } as typeof original; });
  await page.goto("/"); await arrived(page);
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  await page.goto("/?intro"); await expect(film(page)).toBeVisible();
  await expect(film(page)).toBeHidden({ timeout: 8000 }); await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
