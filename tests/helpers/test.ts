import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

/** Every page opens as if the intro film had already played. Its own tests are in `intro.spec.ts`. */
export const test = base.extend<{ pastIntro: void }>({
  pastIntro: [async ({ context }, use) => {
    await context.addInitScript(() => { try { sessionStorage.setItem("selva:intro", "played"); } catch { /* Opaque origins such as about:blank. */ } });
    await use();
  }, { auto: true }],
});
