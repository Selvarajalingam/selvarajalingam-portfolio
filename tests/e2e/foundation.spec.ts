import { expect, test } from "../helpers/test";
import { violations } from "../helpers/axe";
import { paths } from "../helpers/paths";

test("home is readable, keyboard accessible and has valid destinations", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Selvarajalingam | Technology Educator, Software Developer & Product Builder");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I teach technology");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter"); await expect(page.locator("main")).toBeFocused();
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page).toHaveURL(/#selected-work$/);
  const links = await page.locator('a[href^="/"]').evaluateAll((elements) => elements.map((link) => link.getAttribute("href")!));
  for (const href of new Set(links)) expect((await page.request.get(href)).status(), href).toBe(200);
  expect((await page.request.get("/")).headers()["x-content-type-options"]).toBe("nosniff");
});

for (const path of paths) {
  test(`${path} passes accessibility checks and fits every width`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path); await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("main details").evaluateAll((elements) => elements.forEach((element) => element.setAttribute("open", "")));
    expect(await violations(page)).toEqual([]);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) { await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px`).toBe(true); }
  });
}

test("the open menu passes accessibility checks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  expect(await violations(page)).toEqual([]);
});

test("unknown routes return a useful 404 and the old project address redirects", async ({ page }) => {
  expect((await page.goto("/not-a-real-page"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page isn’t here.");
  await page.getByRole("link", { name: "Back to home" }).click(); await expect(page).toHaveURL("/");
  await page.goto("/work/alumni-portal"); await expect(page).toHaveURL("/work/alumni-connect");
});

test("everything reads without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3100/");
  await expect(page.locator("#teach")).toHaveCSS("background-color", "rgb(20, 49, 42)");
  await expect(page.getByRole("heading", { name: "Room for the next idea." })).toBeVisible();
  await page.getByRole("navigation", { name: "Site navigation" }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator(".kit-wall li")).toHaveCount(25); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await expect(page.getByRole("img", { name: "A camera lens" })).toBeVisible();
  await page.goto("http://127.0.0.1:3100/work"); await expect(page.locator(".project-rows > li")).toHaveCount(10);
  await page.getByRole("link", { name: "Research Hub", exact: true }).click();
  await expect(page.getByText("Booking requests and approvals", { exact: true })).toBeVisible();
  await page.goto("http://127.0.0.1:3100/services"); await expect(page.getByText("Website development", { exact: true })).toBeVisible();
  await context.close();
});
