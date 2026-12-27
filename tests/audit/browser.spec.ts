import { expect, test } from "@playwright/test";
import { violations } from "../helpers/axe";
import { paths } from "../helpers/paths";

test("every route passes accessibility checks and reflows with wide text spacing", async ({ page }) => {
  for (const path of paths) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    expect([200, 304], path).toContain((await page.goto(path))?.status());
    await page.locator("main details").evaluateAll((elements) => elements.forEach((element) => element.setAttribute("open", "")));
    expect(await violations(page), path).toEqual([]);
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path}: text spacing at 320px`).toBe(true);
  }
});

test("keyboard navigation, filtering, focus and safe HTTP behavior work across engines", async ({ page, request, browserName }) => {
  await page.goto("/work");
  await expect(page.locator("main")).toBeVisible();
  // This Windows WebKit runner tabs only to form controls by default. Verify skip-link
  // activation there; Chromium/Firefox also verify its position in the native Tab order.
  if (browserName === "webkit") await page.getByRole("link", { name: "Skip to content" }).focus();
  else await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter"); await expect(page.locator("main")).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await expect(page.getByRole("button", { name: "Close menu", exact: true })).toBeFocused();
  await page.keyboard.press("Escape"); await expect(page.getByRole("button", { name: "Open menu", exact: true })).toBeFocused();
  const search = page.getByRole("searchbox", { name: "Find a project" });
  await search.fill("Research Hub"); await expect(page.locator(".project-rows > li")).toHaveCount(1);
  await page.goto("/services"); await page.locator("main summary").nth(1).focus(); await page.keyboard.press("Enter");
  await expect(page.locator("main details").nth(1)).toHaveAttribute("open", "");
  await page.goto("/connect"); await expect(page.getByRole("button", { name: "Send enquiry", exact: true })).toBeDisabled();
  const response = await request.get("/");
  expect(response.headers()["content-security-policy"]).toBe("object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  expect((await request.post("/api/github")).status()).toBe(405);
  expect((await request.post("/api/contact", { data: {}, headers: { origin: "https://invalid.test" } })).status()).toBeGreaterThanOrEqual(400);
  await page.evaluate(() => { const base = document.createElement("base"); base.href = "https://invalid.test/"; document.head.append(base); });
  expect(await page.evaluate(() => document.baseURI)).not.toContain("invalid.test");
});
