import { chromium } from "@playwright/test";

/**
 * Regenerates the social sharing image from the homepage's own first screen.
 * Run `npm run build && npm run start -- --port 3100` first, then `npm run assets:og`.
 */
const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(process.argv[2] ?? "http://127.0.0.1:3100/");
await page.addStyleTag({ content: ".site-header, .hero-actions, .verbs { visibility: hidden; } .hero-top { top: 48px !important; } .hero { min-height: 0 !important; } .hero .word { font-size: 400px !important; padding-bottom: 46px !important; }" });
await page.waitForTimeout(3000);
await page.screenshot({ path: "public/assets/brand/og/portfolio.png" });
await browser.close();
