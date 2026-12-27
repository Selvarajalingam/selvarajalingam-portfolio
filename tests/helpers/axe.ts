import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** Run with reduced motion, where every section paints its own flat colour and contrast can be measured. */
export async function violations(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  return result.violations.map((violation) => ({ id: violation.id, targets: violation.nodes.slice(0, 5).map((node) => `${node.target} ${node.any[0]?.message ?? ""}`) }));
}
