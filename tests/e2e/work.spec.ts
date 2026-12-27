import { expect, test } from "@playwright/test";
import projects from "../../src/content/projects/index.json" with { type: "json" };

test("search and category compose, survive reload and history, announce and reset", async ({ page }) => {
  await page.goto("/work?category=Java+Development");
  const titles = page.locator(".project-rows > li h3");
  await expect(titles).toHaveText(["Alumni Connect", "Full-stack Todo", "DuoChat"]);
  await expect(page.getByRole("button", { name: "Java Development" })).toHaveAttribute("aria-pressed", "true");
  await page.reload(); await expect(titles).toHaveCount(3);
  await page.getByRole("searchbox", { name: "Find a project" }).fill(" ALUMNI ");
  await expect(titles).toHaveText(["Alumni Connect"]);
  await expect(page.getByRole("status").first()).toHaveText("Showing 1 project.");
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused(); await expect(page).toHaveURL("/work"); await expect(titles).toHaveCount(10);
  await page.goBack(); await expect(titles).toHaveCount(1);
  await page.goForward(); await expect(titles).toHaveCount(10);
  await page.getByRole("button", { name: "Data Analytics" }).click();
  await page.getByRole("searchbox").fill("spring");
  await expect(page.getByRole("heading", { name: "No projects match these filters." })).toBeVisible();
});

test("all ten project pages have metadata, honest content and ordered navigation", async ({ page }) => {
  test.setTimeout(90000); await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [index, project] of projects.entries()) {
    expect((await page.goto(`/work/${project.slug}`))?.status()).toBe(200);
    await expect(page).toHaveTitle(`${project.title} | Selvarajalingam`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(page.locator(".case")).toHaveAttribute("data-template", project.featured ? "flagship" : "compact");
    await expect(page.locator(".case-devices img")).toHaveCount("gallery" in project ? 1 : 0);
    const pages = page.getByRole("navigation", { name: "Project navigation" });
    await expect(pages.locator('[rel="prev"]')).toHaveCount(index > 0 ? 1 : 0);
    if (index < projects.length - 1) await expect(pages.locator('[rel="next"]')).toHaveAttribute("href", `/work/${projects[index + 1]!.slug}`);
    else await expect(pages.locator('[rel="next"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: /^Visit project/ })).toHaveCount("demoUrl" in project ? 1 : 0);
  }
  expect((await page.goto("/work/not-a-supplied-project"))?.status()).toBe(404);
});

test("no page links to the two university deployments", async ({ request }) => {
  for (const path of ["/", "/work", "/work/research-hub", "/work/alumni-connect"]) expect(await (await request.get(path)).text()).not.toContain("raisehub.in");
});
