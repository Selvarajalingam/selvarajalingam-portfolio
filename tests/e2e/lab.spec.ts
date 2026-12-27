import { expect, test } from "@playwright/test";

test("the Lab opens empty and says so plainly", async ({ page }) => {
  await page.goto("/lab");
  await expect(page).toHaveTitle("The Lab | Selvarajalingam");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Room for the next idea.");
  await expect(page.getByRole("heading", { name: "No experiments to share just yet." })).toBeVisible();
  await expect(page.locator('main a[href^="/lab/"], main img')).toHaveCount(0);
  await page.getByRole("link", { name: "Explore my work", exact: true }).click();
  await expect(page).toHaveURL("/work");
});

test("unpublished and test-only slugs return 404", async ({ page }) => {
  for (const slug of ["not-a-real-experiment", "test-only"]) {
    expect((await page.goto(`/lab/${slug}`))?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page isn’t here.");
  }
});

