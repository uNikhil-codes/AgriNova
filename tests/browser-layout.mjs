// Run only against the isolated QA frontend/API, never a real-user database.
// Uses the same BASE_URL / CHROMIUM_PATH / CHROMIUM_ARGS as browser-smoke.mjs.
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
let passed = 0;
function check(value, message) {
  assert.ok(value, message);
  passed++;
  console.log("PASS", message);
}
async function navigate(page, name) {
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await page
    .getByRole("dialog", { name: "AgriNova navigation" })
    .getByRole("button", { name, exact: true })
    .click();
}
async function geometry(page) {
  return page.evaluate(() => {
    const shell = document.querySelector(".app-shell"),
      main = shell?.querySelector(".main-shell");
    if (!shell || !main)
      return { error: "Signed-in application shell is missing" };
    const shellRect = shell.getBoundingClientRect(),
      style = getComputedStyle(shell),
      mainRect = main.getBoundingClientRect();
    const contentLeft =
      shellRect.left +
      parseFloat(style.borderLeftWidth) +
      parseFloat(style.paddingLeft);
    const contentRight =
      shellRect.right -
      parseFloat(style.borderRightWidth) -
      parseFloat(style.paddingRight);
    const scene = main.querySelector(".cinematic-home,.farmer-tour"),
      sceneRect = scene?.getBoundingClientRect();
    return {
      contentLeft,
      contentRight,
      mainLeft: mainRect.left,
      mainRight: mainRect.right,
      sceneLeft: sceneRect?.left,
      sceneRight: sceneRect?.right,
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  });
}
function fillsShell(g) {
  return (
    !g.error &&
    !g.overflow &&
    Math.abs(g.mainLeft - g.contentLeft) < 1 &&
    Math.abs(g.mainRight - g.contentRight) < 1
  );
}
try {
  for (const role of ["farmer", "vendor"]) {
    const context = await browser.newContext({
      viewport: { width: 1335, height: 900 },
      reducedMotion: "reduce",
    });
    const stamp = Date.now();
    const response = await context.request.post(base + "/api/auth/signup", {
      data: {
        role,
        name: `Layout ${role}`,
        email: `layout-${role}-${stamp}@test.invalid`,
        password: "LayoutQApassword!",
      },
    });
    assert.equal(response.status(), 200, "Isolated QA signup must succeed");
    const session = await response.json();
    await context.addInitScript(
      ({ token }) => {
        localStorage.setItem("sustain_token", token);
        localStorage.setItem("sustain_lang", "en");
      },
      { token: session.token },
    );
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base);
    await page.waitForSelector(".app-shell .cinematic-home");
    for (const width of [1335, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const g = await geometry(page);
      check(
        fillsShell(g) &&
          Math.abs(g.sceneLeft - g.contentLeft) < 1 &&
          Math.abs(g.sceneRight - g.contentRight) < 1,
        `${role} home fills the entire content width at ${width}px: ${JSON.stringify(g)}`,
      );
    }
    await page.setViewportSize({ width: 1335, height: 900 });
    if (role === "vendor")
      await page.screenshot({
        path: path.join(root, "tests/layout-vendor-desktop.png"),
        animations: "disabled",
      });
    await navigate(page, "How it works");
    await page.waitForSelector(".farmer-tour");
    let g = await geometry(page);
    check(
      fillsShell(g) && Math.abs(g.sceneRight - g.contentRight) < 1,
      `${role} guide has no leftover sidebar gutter`,
    );
    await navigate(page, role === "vendor" ? "Marketplace" : "Crop journey");
    await page.waitForSelector(".workspace-shell");
    g = await geometry(page);
    check(
      fillsShell(g),
      `${role} working screen fills its padded content area`,
    );
    await page
      .getByRole("button", { name: "Account settings", exact: true })
      .click();
    await page.waitForSelector(".settings-grid");
    g = await geometry(page);
    check(
      fillsShell(g),
      `${role} account screen fills its padded content area`,
    );
    check(
      errors.length === 0,
      `${role} layout navigation has no runtime errors`,
    );
    await context.close();
  }
  console.log(
    `\n${passed} signed-in layout checks passed using isolated QA records.`,
  );
} finally {
  await browser.close();
}
