import { expect, test } from "@playwright/test";
import curation from "../../src/content/github/repositories.json" with { type: "json" };

test("curated repository links survive a failed API without fake counts", async ({ page }) => {
  const upstreamRequests: string[] = [];
  page.on("request", (request) => { if (/api\.github\.com|youtube\.com|googleapis\.com/.test(request.url())) upstreamRequests.push(request.url()); });
  await page.route("**/api/github", (route) => route.fulfill({ status: 503, json: { error: "test-only outage" } }));
  await page.goto("/work");
  await page.locator(".github-repositories").scrollIntoViewIfNeeded();
  await expect(page.locator(".repository-card")).toHaveCount(4);
  await expect(page.locator(".repository-fallback")).toBeVisible();
  await expect(page.locator(".repository-metadata")).toHaveCount(0);
  for (const repository of curation.repositories) await expect(page.locator(`.repository-card a[href="${repository.url}"]`)).toBeVisible();
  expect(upstreamRequests).toEqual([]);
});

test("only matching validated snapshot fields enhance curated repositories (mocked)", async ({ page }) => {
  await page.route("**/api/github", (route) => route.fulfill({ json: { repositories: [
    { ...curation.repositories[0], metadata: { stars: 0, forks: 2, language: "Java", checkedAt: "2026-11-19T00:00:00Z" }, description: "UNREVIEWED_DESCRIPTION" },
    { ...curation.repositories[1], metadata: { stars: -1, forks: 2, language: "Python", checkedAt: "invalid" } },
    { name: "unapproved-repository", url: "https://evil.test/", metadata: { stars: 1000, forks: 5, language: "Unknown", checkedAt: "2026-11-19T00:00:00Z" } },
  ] } }));
  await page.goto("/work"); await page.locator(".github-repositories").scrollIntoViewIfNeeded();
  await expect(page.locator(".repository-metadata")).toHaveCount(1);
  await expect(page.locator(".repository-metadata").first()).toContainText("Main language: Java");
  await expect(page.locator(".repository-metadata dd")).toHaveText(["0", "2"]);
  await expect(page.locator(".repository-checked time")).toHaveAttribute("datetime", "2026-11-19T00:00:00Z");
  await expect(page.getByText("UNREVIEWED_DESCRIPTION")).toHaveCount(0);
  await expect(page.locator('main a[href="https://evil.test/"]')).toHaveCount(0);
  await expect(page.locator(".repository-fallback")).toBeVisible();
});

test("the actual disabled snapshot API is safe and independent of arbitrary query input", async ({ request }) => {
  const response = await request.get("/api/github?owner=someone-else&url=https://evil.test");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  const body = await response.json();
  expect(body.repositories).toHaveLength(4);
  expect(body.repositories.every((repository: { metadata: unknown }) => repository.metadata === null)).toBe(true);
  expect(JSON.stringify(body)).not.toMatch(/someone-else|evil|token|Authorization|description/);
});
