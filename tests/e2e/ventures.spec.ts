import { expect, test } from "@playwright/test";
import ventures from "../../src/content/ventures/index.json" with { type: "json" };

test("venture directory links to four factual detail pages and real enquiry destinations", async ({ page }) => {
  await page.goto("/ventures");
  await expect(page).toHaveTitle("Ventures | Selvarajalingam");
  await expect(page.locator(".venture-card")).toHaveCount(4);
  test.setTimeout(90000);
  for (const venture of ventures) {
    await page.locator(`.venture-card a[href="/ventures/${venture.slug}"]`).click();
    await expect(page).toHaveURL(`/ventures/${venture.slug}`);
    await expect(page).toHaveTitle(`${venture.title} | Ventures | Selvarajalingam`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(venture.title);
    await expect(page.locator(".venture-status")).toHaveText("Live & Active");
    await expect(page.getByText("Product & Technology Lead | Business & Product Development Lead", { exact: true })).toBeVisible();
    await expect(page.locator("main img, main time")).toHaveCount(0);
    if (venture.website.status === "available") {
      const link = page.getByRole("link", { name: `Visit ${venture.title} website (opens in a new tab)` });
      await expect(link).toHaveAttribute("href", venture.website.url!);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    } else {
      await expect(page.getByText("Website coming soon", { exact: true })).toBeVisible();
      await expect(page.locator('main a[target="_blank"]')).toHaveCount(0);
    }
    const enquiry = page.getByRole("link", { name: `Enquire about ${venture.title}`, exact: true });
    await enquiry.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/connect");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Let’s connect.");
    await page.goBack();
    await page.getByRole("link", { name: "Back to Ventures", exact: true }).click();
  }
});

test("unknown ventures return 404", async ({ page }) => {
  expect((await page.goto("/ventures/not-a-supplied-venture"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page isn’t here.");
});

