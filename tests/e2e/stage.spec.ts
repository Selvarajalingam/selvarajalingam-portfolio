import { expect, test } from "../helpers/test";

const scrollTo = (page: import("@playwright/test").Page, selector: string, screens: number) => page.evaluate(([target, offset]) => { const el = document.querySelector(target as string)!; window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + Number(offset) * innerHeight, behavior: "instant" }); }, [selector, screens] as const);
const channels = (page: import("@playwright/test").Page) => page.locator(".stage-bg").evaluate((el) => getComputedStyle(el).backgroundColor);

test("each chapter floods the page with its colour and raises its word", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/flow/);
  for (const [chapter, colour] of [["teach", "rgb(20, 49, 42)"], ["build", "rgb(232, 234, 236)"], ["create", "rgb(146, 0, 15)"], ["innovate", "rgb(0, 0, 0)"]] as const) {
    await scrollTo(page, `#${chapter}`, 1.1);
    await expect.poll(() => channels(page)).toBe(colour);
    await expect.poll(() => page.locator(`#${chapter} .w b`).last().evaluate((el) => (el as HTMLElement).style.transform)).toBe("translateY(0%)");
    await expect(page.locator(`[data-chapter][href="#${chapter}"]`)).toHaveClass(/on/);
  }
  await scrollTo(page, "#connect", .95);
  await expect.poll(() => channels(page)).toBe("rgb(207, 209, 212)");
  await expect(page.getByRole("heading", { name: "Let's make something meaningful." })).toBeInViewport();
  expect(errors).toEqual([]);
});

test("project panels open onto the approved screens", async ({ page }) => {
  await page.goto("/");
  const reveal = page.locator(".panel .reveal").first();
  await scrollTo(page, ".panels", 0);
  await expect.poll(() => reveal.evaluate((el) => getComputedStyle(el).clipPath)).toContain("circle(0px");
  await scrollTo(page, ".panels", 1.1);
  await expect.poll(() => reveal.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
  await expect(reveal.getByRole("img")).toBeInViewport();
});

test("internal links flood into the next page, and back and forward still work", async ({ page }) => {
  await page.goto("/work");
  await expect(page.locator("html")).toHaveClass(/flow/);
  await page.getByRole("link", { name: "Hearth", exact: true }).click();
  await expect(page).toHaveURL("/work/hearth");
  await expect.poll(() => channels(page)).toBe("rgb(167, 184, 161)");
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator(".stage-veil")).toHaveCSS("clip-path", /circle\(0px/);
  await page.goBack(); await expect(page).toHaveURL("/work");
  await expect.poll(() => channels(page)).toBe("rgb(232, 234, 236)");
  await page.goForward(); await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hearth");
});

test("a chapter link and a deep link both land with the word standing", async ({ page }) => {
  await page.goto("/#create");
  await expect(page.locator("#create .word")).toBeInViewport();
  await expect.poll(() => channels(page)).toBe("rgb(146, 0, 15)");
  await page.locator('[data-chapter][href="#build"]').click();
  await expect.poll(() => channels(page), { timeout: 8000 }).toBe("rgb(232, 234, 236)");
  await expect(page).toHaveURL("/#build");
});

test("the first screen previews each chapter on hover", async ({ page, isMobile }) => {
  test.skip(isMobile, "The preview words are a pointer feature; phones use the chapter bar.");
  await page.goto("/"); await expect(page.locator("html")).toHaveClass(/flow/);
  await page.locator('[data-verb][href="#create"]').hover();
  await expect.poll(() => channels(page)).toBe("rgb(146, 0, 15)");
  await expect(page.locator("#hero")).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.locator("#hero h1").hover();
  await expect.poll(() => channels(page)).toBe("rgb(207, 209, 212)");
});

test("reduced motion gives a still page with nothing hidden", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/flow/);
  await expect(page.locator("#teach")).toHaveCSS("background-color", "rgb(20, 49, 42)");
  await expect(page.locator(".path > svg")).toBeHidden();
  await expect(page.locator(".panel .reveal").first()).toHaveCSS("clip-path", "none");
  await page.getByRole("link", { name: "All ten projects" }).click();
  await expect(page).toHaveURL("/work");
});

test("flat full stops stay in place when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) { return type.startsWith("webgl") ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest); } as typeof original; });
  await page.goto("/services");
  await expect(page.locator("html")).not.toHaveClass(/ball-on/);
  await expect(page.locator("h1 .seat")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("the menu closes with its opening animation in reverse", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Site menu" });
  for (const how of ["button", "escape", "link"]) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
    // Record it in the page: a busy machine can finish the whole animation before the test looks.
    await dialog.evaluate((el) => { const menu = el as HTMLDialogElement; delete menu.dataset.shrunk; const animate = HTMLElement.prototype.animate; menu.animate = (...args) => { const animation = animate.apply(menu, args); animation.addEventListener("finish", () => { menu.dataset.shrunk = String(menu.open); }); return animation; }; });
    if (how === "button") await page.getByRole("button", { name: "Close menu" }).click();
    else if (how === "escape") await page.keyboard.press("Escape");
    else await dialog.getByRole("link", { name: "Work", exact: true }).click();
    await expect(dialog).not.toBeVisible();
    // It finished shrinking while still open, rather than vanishing at once.
    await expect(page.locator("#site-menu"), how).toHaveAttribute("data-shrunk", "true");
  }
  await expect(page).toHaveURL("/work");
  await expect(page.locator("body")).not.toHaveCSS("overflow-y", "hidden");
});

test("menu contains focus, closes on Escape and restores scrolling", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Site menu" });
  await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await expect(page.locator("body")).toHaveCSS("overflow-y", "hidden");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible(); await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL("/about"); await expect(dialog).not.toBeVisible();
});

test("text never runs through the header while a page scrolls under it", async ({ page }) => {
  for (const path of ["/", "/work", "/about", "/work/research-hub", "/work/full-stack-todo"]) {
    await page.goto(path); await expect(page.locator("html")).toHaveClass(/flow/);
    const title = path === "/" ? ".hero-top" : "main h1";
    // Bring the first line of the title level with the header.
    await page.evaluate((selector) => { const text = document.querySelector(selector)!; window.scrollTo({ top: text.getBoundingClientRect().top + scrollY - 20, behavior: "instant" }); }, title);
    await expect.poll(() => page.evaluate((selector) => {
      const backing = Number(getComputedStyle(document.querySelector(".site-header")!, "::before").opacity) > .95;
      return backing || getComputedStyle(document.querySelector(selector)!).maskImage.includes("gradient");
    }, title), { message: path }).toBe(true);
  }
  await page.goto("/"); await expect(page.locator(".hero-top")).toHaveCSS("mask-image", "none");
});

test("the header takes the colours of the next-project block passing beneath it", async ({ page }) => {
  await page.goto("/work/research-hub"); await expect(page.locator("html")).toHaveClass(/flow/);
  await scrollTo(page, ".next-up", .95);
  await expect(page.locator(".site-header [data-tint]").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect.poll(() => channels(page)).toBe("rgb(20, 63, 107)");
  await expect.poll(() => page.locator(".site-header").evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("0");
});
