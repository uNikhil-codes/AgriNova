// Run ONLY against an isolated database. Start Vite on 3001, API on 8001.
// Optional CHROMIUM_PATH and CHROMIUM_ARGS support a pre-installed browser.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "frontend/package.json"));
const { chromium } = require("playwright");
const base = process.env.BASE_URL || "http://localhost:3001";
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [
    "--no-sandbox",
    ...(process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : []),
  ],
});
const errors = [],
  stamp = Date.now();
let passed = 0;
function check(value, message) {
  assert.ok(value, message);
  passed++;
  console.log("PASS", message);
}
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const farmer = await context.newPage();
farmer.on("pageerror", (e) => errors.push(e.message));
async function nav(page, name) {
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await page
    .getByRole("dialog", { name: "AgriNova navigation" })
    .getByRole("button", { name, exact: true })
    .click();
}
async function signup(page, role, name, email) {
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  if (role === "vendor")
    await page
      .locator(".role-options button")
      .filter({ hasText: "Vendor" })
      .click();
  await page.locator('[name="name"]').fill(name);
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill("BrowserQApassword!");
  await page
    .getByRole("button", {
      name: "Create my " + role + " account",
      exact: true,
    })
    .click();
}
try {
  await farmer.goto(base);
  await farmer.waitForSelector(".cinematic-home");
  check(
    (await farmer
      .getByRole("heading", { name: /A little care.*A better harvest/ })
      .count()) === 1,
    "Minimal cinematic entry renders",
  );
  check(
    (await farmer.locator(".farm-stats,.nova-bottom-grid").count()) === 0,
    "Entry has no metric cards or information overload",
  );
  check(
    (await farmer.locator("canvas").count()) === 0,
    "Heavy 3D scene is not loaded at entry",
  );
  await farmer.getByRole("button", { name: /Explore in 3D/ }).click();
  await farmer.waitForSelector("canvas");
  check(
    (await farmer.locator("canvas").count()) === 1,
    "On-demand interactive 3D farm renders",
  );
  const scene = farmer.getByRole("img", {
    name: /Interactive illustrative 3D farm/,
  });
  await scene.focus();
  await farmer.keyboard.press("ArrowRight");
  await farmer.getByRole("button", { name: "Reset field rotation" }).click();
  await farmer.keyboard.press("Escape");
  await farmer.waitForSelector(".field-preview", { state: "hidden" });
  check(true, "3D dialog supports keyboard rotation, reset and Escape");
  await farmer
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  check(
    await farmer
      .getByRole("dialog", { name: "AgriNova navigation" })
      .isVisible(),
    "Glass navigation menu opens",
  );
  await farmer.keyboard.press("Escape");
  check(
    await farmer
      .getByRole("button", { name: "Open navigation", exact: true })
      .evaluate((el) => document.activeElement === el),
    "Closing menu restores keyboard focus",
  );
  await farmer
    .getByRole("button", { name: "How it works", exact: true })
    .click();
  check(
    await farmer
      .getByRole("heading", { name: "Take a photo.", exact: true })
      .isVisible(),
    "Farmer explanation is on a separate visual screen",
  );
  await farmer.getByRole("button", { name: "Next step", exact: true }).click();
  check(
    await farmer
      .getByRole("heading", { name: "Understand the signs.", exact: true })
      .isVisible(),
    "Guide advances one simple step at a time",
  );
  await farmer.getByRole("button", { name: "Next step", exact: true }).click();
  check(
    await farmer
      .getByRole("heading", { name: "Grow. Connect. Sell.", exact: true })
      .isVisible(),
    "Guide explains the marketplace without invented metrics",
  );
  await farmer
    .getByRole("button", { name: "AgriNova home", exact: true })
    .click();
  await farmer.getByRole("button", { name: "ಕನ್ನಡ", exact: true }).click();
  check(
    (await farmer.locator(".cinematic-copy h1").innerText()).includes("ಕಾಳಜಿ"),
    "Kannada cinematic entry switches",
  );
  await farmer.getByRole("button", { name: "English", exact: true }).click();
  for (const width of [320, 390, 768]) {
    await farmer.setViewportSize({ width, height: 844 });
    check(
      await farmer.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Entry has no horizontal overflow at " + width + "px",
    );
  }
  await farmer.setViewportSize({ width: 1440, height: 1000 });
  const name = `QA Farmer ${stamp}`,
    email = `qa-farmer-${stamp}@test.invalid`;
  await signup(farmer, "farmer", name, email);
  await farmer.waitForSelector(".cinematic-home");
  check(
    (await farmer.locator(".farm-stats").count()) === 0,
    "Signed-in home stays simple",
  );
  await farmer
    .getByRole("button", { name: "Check my crop", exact: true })
    .click();
  await farmer.waitForSelector(".modal");
  check(
    (await farmer.locator('.modal input[type="number"]:visible').count()) === 0,
    "Sensor form is optional and collapsed",
  );
  const image = path.join(root, "frontend/public/images/chilli-hero.webp");
  await farmer
    .locator('input[aria-label="Field photos"]')
    .setInputFiles([image, image]);
  await farmer
    .getByRole("button", { name: /Compare all photos|Save field photos/ })
    .click();
  await farmer.waitForSelector(".comparison-panel");
  check(
    (await farmer.locator(".timeline-item").count()) === 2,
    "Multi-photo upload preserves both observations",
  );
  check(
    (await farmer.locator(".recorded-readings").innerText()).includes(
      "No sensor readings",
    ),
    "Absent sensors are not invented",
  );
  check(
    (await farmer.locator(".insight-content").innerText()).includes(
      "AI analysis not available",
    ),
    "Missing AI key is clearly reported",
  );
  check(
    (await farmer.locator(".insight-details:not([open])").count()) === 1,
    "Detailed guidance starts collapsed",
  );
  await farmer
    .getByRole("button", { name: "Upload field photo", exact: true })
    .click();
  await farmer.locator('input[aria-label="Field photos"]').setInputFiles(image);
  await farmer.getByRole("button", { name: /Add sensor data/ }).click();
  await farmer.locator('input[name="moisture"]').fill("58");
  await farmer
    .getByRole("button", { name: /Compare all photos|Save field photos/ })
    .click();
  await farmer.waitForSelector(".modal", { state: "hidden" });
  await farmer.waitForFunction(() =>
    document.querySelector(".recorded-readings")?.textContent.includes("58"),
  );
  check(true, "Optional sensor value is saved and shown");
  await farmer
    .getByRole("button", { name: "Ready to sell?", exact: true })
    .click();
  await farmer.locator('input[name="quantity"]').fill("400");
  await farmer.locator('input[name="price"]').fill("90");
  await farmer.locator('input[name="ready"]').check();
  await farmer
    .getByRole("button", { name: "List my harvest", exact: true })
    .click();
  await farmer.waitForSelector(".modal", { state: "hidden" });
  await nav(farmer, "Marketplace");
  await farmer.waitForSelector(".listing-card");
  check(
    (
      await farmer
        .locator(".listing-card")
        .filter({ hasText: name })
        .innerText()
    ).includes("₹90"),
    "Farmer listing retains INR price and ownership",
  );
  const download = farmer.waitForEvent("download");
  await farmer.getByRole("button", { name: /Download report/ }).click();
  check(
    (await download).suggestedFilename().includes("agrinova"),
    "Activity report downloads with AgriNova branding",
  );
  const vcontext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const vendor = await vcontext.newPage();
  vendor.on("pageerror", (e) => errors.push(e.message));
  await vendor.goto(base);
  await signup(
    vendor,
    "vendor",
    `QA Vendor ${stamp}`,
    `qa-vendor-${stamp}@test.invalid`,
  );
  await vendor.waitForSelector(".cinematic-home");
  await vendor
    .getByRole("button", { name: "Explore harvests", exact: true })
    .click();
  await vendor.getByRole("searchbox", { name: "Search harvests" }).fill(name);
  await vendor
    .getByRole("button", { name: "Request harvest", exact: true })
    .click();
  await vendor.locator('.modal input[type="number"]:visible').fill("100");
  await vendor.getByRole("button", { name: "Send purchase request" }).click();
  await vendor.waitForSelector(".modal", { state: "hidden" });
  await vendor.getByRole("button", { name: "Contact farmer" }).first().click();
  check(
    (await vendor.locator(".contact-view").innerText()).includes(email),
    "Vendor receives real farmer contact details",
  );
  check(
    (await vendor.locator('.contact-view a[href^="tel:"]').count()) === 0,
    "No invented phone number",
  );
  await vendor.getByRole("button", { name: "Close dialog" }).click();
  // Navigate away and back to refresh the real request data.
  await nav(farmer, "My farm");
  await nav(farmer, "Marketplace");
  await farmer
    .getByRole("button", { name: "Accept request", exact: true })
    .click();
  await farmer.waitForFunction(() =>
    document
      .querySelector(".request-card .badge")
      ?.textContent.includes("Accepted"),
  );
  check(true, "Farmer accepts buyer request");
  await farmer
    .getByRole("button", { name: "Mark completed", exact: true })
    .click();
  await farmer.waitForFunction(() =>
    document
      .querySelector(".request-card .badge")
      ?.textContent.includes("Completed"),
  );
  check(true, "Farmer completes request");
  await farmer.setViewportSize({ width: 390, height: 844 });
  check(
    await farmer.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Marketplace has no mobile overflow",
  );
  await nav(farmer, "My farm");
  await farmer
    .getByRole("button", { name: "Check my crop", exact: true })
    .click();
  await farmer.waitForSelector(".modal");
  check(
    await farmer.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Upload dialog fits mobile",
  );
  await farmer.keyboard.press("Escape");
  await farmer.waitForSelector(".modal", { state: "hidden" });
  check(true, "Mobile dialog closes with Escape");
  await farmer.getByRole("button", { name: "Account settings" }).click();
  await farmer.getByRole("button", { name: /Sign out/, exact: true }).click();
  await farmer.waitForSelector(".world-signin");
  check(true, "Sign out returns to public farm view");
  check(errors.length === 0, "No browser runtime errors: " + errors.join("; "));
  console.log(
    `\n${passed} browser checks passed. QA records are confined to the isolated database.`,
  );
} catch (error) {
  console.error("Browser errors:", errors, "Failure:", error.message);
  await farmer
    .screenshot({
      path: path.join(root, "tests/failure-desktop.png"),
      fullPage: true,
      animations: "disabled",
      timeout: 5000,
    })
    .catch(() => {});
  throw error;
} finally {
  await browser.close();
}
