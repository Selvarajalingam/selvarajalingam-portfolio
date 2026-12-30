import { beatHeight, end, finale, score, screens } from "../../src/components/experience/score";
import { expect, test } from "../helpers/test";

// Positions come from the climb's own timing, in screens of scroll, so changing its pace does not break these tests.
const onStep = (index: number) => (score.at(index)!.on + score.at(index)!.off) / 2 * beatHeight;
const inEnding = (share: number) => (finale + (end - finale) * share) * beatHeight;
const last = 4; // "journey" and the four milestones carry type; the steps between them are blank

const at = (page: import("@playwright/test").Page, screens: number) => page.evaluate((y) => { const track = document.querySelector(".climb-track")!; window.scrollTo({ top: track.getBoundingClientRect().top + scrollY + y * innerHeight, behavior: "instant" }); }, screens);
const year = (page: import("@playwright/test").Page, index: number) => page.locator(".climb-year").nth(index);

test("the journey climbs from 2020 to the planet, then gives the page back", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/experience"); await expect(page.locator(".climb")).toHaveClass(/\bon\b/);
  await expect(page.locator(".climb-year")).toHaveText(["journey", "2020", "2024", "2024", "2026"]);
  await expect(year(page, 0)).toBeVisible(); await expect(page.locator(".climb-say")).toHaveCSS("opacity", "1");
  await at(page, onStep(1)); await expect(year(page, 1)).toBeVisible(); await expect(year(page, last)).toBeHidden();
  await at(page, onStep(-1)); await expect(year(page, last)).toBeVisible(); await expect(page.locator(".climb-text").last()).toContainText("RVS College of Engineering and Technology, 2026 to present.");
  await at(page, inEnding(.998)); await expect(page.locator(".climb-last b").last()).toBeVisible(); await expect(page.locator(".climb-row p").last()).toHaveCSS("opacity", "1");
  await expect(page.locator(".site-header [data-tint]").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.locator("#product-role h2").scrollIntoViewIfNeeded(); await at(page, screens + .4);
  await expect(page.locator(".climb")).not.toHaveClass(/\bon\b/); await expect(page.locator(".climb-row > div")).toHaveCSS("position", "absolute");
  await at(page, onStep(1)); await expect(year(page, 1)).toBeVisible();
  expect(errors).toEqual([]);
});

test("the opening word does not move when the script takes over", async ({ page, browser }) => {
  const size = page.viewportSize()!; const plain = await browser.newContext({ viewport: size }); const before = await plain.newPage();
  await before.route(/\.js(\?|$)/, (route) => route.abort()); await before.goto("/experience"); await before.evaluate(() => document.fonts.ready);
  await page.goto("/experience"); await expect(page.locator(".climb")).toHaveClass(/\bon\b/); await expect.poll(() => year(page, 0).evaluate((el) => el.style.fontSize)).not.toBe("");
  const [a, b] = [(await year(before, 0).boundingBox())!, (await year(page, 0).boundingBox())!]; await plain.close();
  for (const side of ["x", "y", "width", "height"] as const) expect(Math.abs(a[side] - b[side]), side).toBeLessThan(3);
});

test("with reduced motion the journey is a plain list", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/experience");
  await expect(page.locator(".climb-track")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1, name: "My journey" })).toBeVisible();
  await expect(page.locator(".climb-list li")).toHaveCount(4); await expect(page.locator(".climb-list li").last()).toBeVisible();
});

test("the homepage links to the journey, and it can be left halfway", async ({ page }) => {
  await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/);
  await page.getByRole("link", { name: "See my journey, step by step" }).click(); await expect(page).toHaveURL("/experience");
  await expect(page.locator(".climb")).toHaveClass(/\bon\b/); await at(page, inEnding(.998)); await expect(page.locator(".climb-row p").last()).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: /menu/i }).click(); await page.locator("dialog").getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL("/about"); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await expect(page.locator(".climb")).toHaveCount(0);
  await expect(page.locator(".stage-ball")).toHaveCSS("clip-path", "none");
});

test("each header word changes colour only when the darkness reaches it", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 821, "The words sit too close together on a phone to tell apart.");
  await page.goto("/experience"); await expect(page.locator(".climb")).toHaveClass(/\bon\b/);
  await at(page, inEnding(.052)); // the dark circle covers the navigation in the middle, but not yet the name on the left
  const [name, navigation] = [page.locator(".site-header [data-tint]").first(), page.locator(".site-header nav[data-tint]")];
  await expect(navigation).toHaveCSS("color", "rgb(255, 255, 255)"); await expect(name).toHaveCSS("color", "rgb(8, 8, 8)");
  await at(page, inEnding(.42)); await expect(name).toHaveCSS("color", "rgb(255, 255, 255)");
});
