import { expect, test } from "../helpers/test";
import type { Page } from "@playwright/test";

const channels = (page: Page) => page.locator(".stage-bg").evaluate((el) => getComputedStyle(el).backgroundColor);
const toNext = (page: Page, screens: number) => page.evaluate((offset) => { const top = document.querySelector(".next-up")!.getBoundingClientRect().top; window.scrollTo({ top: top + scrollY + offset * innerHeight, behavior: "instant" }); }, screens);
/** What the object's canvas shows right now, as a short fingerprint. */
const picture = (page: Page) => page.locator("[data-scene] canvas").evaluate((el) => { const canvas = el as HTMLCanvasElement; const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width || 1, canvas.height || 1); let sum = 0; for (let i = 0; i < data.length; i += 404) sum = (sum * 31 + data[i]! + data[i + 3]!) % 1e9; return sum; });
const open = async (page: Page, slug: string) => { await page.goto(`/work/${slug}`); await expect(page.locator("html")).toHaveClass(/flow/); };

test("the object plays with the scroll and goes back the same way", async ({ page }) => {
  await open(page, "full-stack-todo"); await expect(page.locator("[data-scene]")).toHaveClass(/live/); await page.waitForTimeout(2600);
  const first = await picture(page);
  await page.evaluate(() => window.scrollTo({ top: innerHeight * .6, behavior: "instant" })); await expect.poll(() => picture(page)).not.toBe(first);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await expect.poll(() => picture(page)).toBe(first);
});

test("the ball floods the page with the next project's colour, and it stays", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await open(page, "career-crafter"); await expect.poll(() => channels(page)).toBe("rgb(53, 34, 26)");
  await toNext(page, .95); await expect.poll(() => channels(page)).toBe("rgb(242, 193, 75)");
  await expect(page.locator(".case-next")).toBeInViewport(); await expect(page.locator(".next-link .prop img")).toBeInViewport();
  await expect.poll(() => page.locator(".next-up").evaluate((el) => (el as HTMLElement).style.getPropertyValue("--up"))).toBe("1.000");
  await page.getByRole("navigation", { name: "Next project" }).getByRole("link").click({ position: { x: 200, y: 400 } });
  await expect(page).toHaveURL("/work/full-stack-todo"); await expect(page.getByRole("heading", { level: 1 })).toHaveText("Full-stack Todo");
  expect(await page.evaluate(() => scrollY)).toBe(0); await expect.poll(() => channels(page)).toBe("rgb(242, 193, 75)"); expect(errors).toEqual([]);
});

test("the small Work link above a title can be clicked", async ({ page }) => {
  await open(page, "duo-chat"); await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Work" }).click(); await expect(page).toHaveURL("/work");
});

test("without motion every picture is finished and nothing waits for the scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/work/phishing-detection");
  await expect(page.locator("[data-scene] img")).toHaveCSS("opacity", "1"); await expect(page.locator("[data-scene]")).not.toHaveClass(/live/);
  await expect(page.locator(".next-up")).toHaveCSS("background-color", "rgb(152, 52, 10)");
});

test("a film that does not arrive leaves the finished picture", async ({ page }) => {
  await page.route("**/assets/work/*.bin", (route) => route.abort()); await open(page, "sentiment-analysis");
  await expect(page.locator("[data-scene] img")).toHaveCSS("opacity", "1");
});

test("no project page is wider than the screen", async ({ page }) => {
  for (const width of page.viewportSize()!.width < 821 ? [320, 390, 768] : [1024, 1440, 1885]) {
    await page.setViewportSize({ width, height: 800 });
    for (const slug of ["sentiment-analysis", "waterbuddy", "alumni-connect"]) {
      await open(page, slug);
      const edge = await page.evaluate(() => { const range = document.createRange(); range.selectNodeContents(document.querySelector("h1")!); return Math.max(range.getBoundingClientRect().right, document.documentElement.scrollWidth); });
      expect(edge, `${slug} at ${width}`).toBeLessThanOrEqual(width);
    }
  }
});
