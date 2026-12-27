import { expect, test } from "@playwright/test";
import { chooseSelect } from "../helpers/select";

test("the subject menu works by keyboard, touch and typeahead inside a narrow screen", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ json: { available: true } }));
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/connect");
  await expect(page.locator("select")).toHaveCount(0);
  const subject = page.getByRole("combobox", { name: "Subject", exact: true });
  await subject.focus(); await subject.press("ArrowDown"); await subject.press("End"); await subject.press("Enter");
  await expect(subject).toHaveAttribute("data-value", "Other");
  await subject.press("t"); await subject.press("Enter"); await expect(subject).toHaveAttribute("data-value", "Training");
  await subject.click();
  const box = await page.getByRole("listbox", { name: "Subject", exact: true }).boundingBox();
  expect(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= 320 && box.y + box.height <= 720).toBeTruthy();
  await subject.press("Escape"); await expect(subject).toBeFocused();
});

test("contact subject is required and preserves its error association", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ json: { available: true } }));
  await page.goto("/connect");
  await page.getByLabel("Name", { exact: true }).fill("Test visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Message", { exact: true }).fill("This is a local validation test message.");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  const subject = page.getByRole("combobox", { name: "Subject", exact: true });
  await expect(subject).toBeFocused();
  await expect(subject).toHaveAttribute("aria-invalid", "true");
  await expect(subject).toHaveAttribute("aria-describedby", "subject-error");
  await chooseSelect(page, "Subject", "Training");
  await expect(page.locator('input[type="hidden"][name="subject"]')).toHaveValue("Training");
});
