import { createRequire } from "module";
import { spawn } from "child_process";
import assert from "assert";

const require = createRequire(import.meta.url);
const { chromium } = require("/home/mykhailo-zhuk/.local/share/mise/installs/npm-playwright/latest/node_modules/playwright");

const PORT = 4105;
const BASE_URL = `http://localhost:${PORT}`;
const SCREENSHOT_PATH = "/home/mykhailo-zhuk/Projects/project-taste-update/spa-preview-1440.png";

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    env: { ...process.env, DATABASE_URL: "file:./dev.db" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let serverLogs = "";
  server.stdout.on("data", (d) => {
    serverLogs += d.toString();
  });
  server.stderr.on("data", (d) => {
    serverLogs += d.toString();
  });

  let browser;
  try {
    await waitForServer(`${BASE_URL}/en`);

    browser = await chromium.launch({
      executablePath: "/usr/bin/chromium",
      args: ["--no-sandbox"],
    });

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // 1. Verify /en loads cleanly
    const enRes = await page.goto(`${BASE_URL}/en`, { waitUntil: "networkidle" });
    assert.strictEqual(enRes?.status(), 200, "/en should return HTTP 200");

    // 2. Check #visit and #treatments bounding boxes (no overlap)
    const boxes = await page.evaluate(() => {
      const visit = document.querySelector("#visit");
      const treatments = document.querySelector("#treatments");
      if (!visit || !treatments) {
        return { missing: true, hasVisit: !!visit, hasTreatments: !!treatments };
      }
      const v = visit.getBoundingClientRect();
      const t = treatments.getBoundingClientRect();
      return {
        missing: false,
        visitBottom: Math.round(v.bottom),
        treatmentsTop: Math.round(t.top),
        gap: Math.round(t.top - v.bottom),
      };
    });

    assert.strictEqual(boxes.missing, false, `Missing #visit or #treatments: ${JSON.stringify(boxes)}`);
    assert.ok(
      boxes.visitBottom <= boxes.treatmentsTop,
      `Section overlap detected: #visit bottom (${boxes.visitBottom}) > #treatments top (${boxes.treatmentsTop})`
    );
    console.log(
      `PASS bounding-box: #visit bottom=${boxes.visitBottom}px <= #treatments top=${boxes.treatmentsTop}px (gap=${boxes.gap}px)`
    );

    // 3. Save 1440x900 desktop screenshot of /en
    await page.screenshot({ path: SCREENSHOT_PATH, fullPage: false });
    console.log(`Saved screenshot: ${SCREENSHOT_PATH}`);

    // 4. Verify other key routes
    const routes = ["/en/services", "/en/packages/nordic-relaxation", "/fr", "/uk"];
    for (const route of routes) {
      const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      assert.strictEqual(res?.status(), 200, `${route} should return HTTP 200`);
      const textLen = await page.evaluate(() => document.body.innerText.trim().length);
      assert.ok(textLen > 50, `${route} rendered empty body`);
      console.log(`PASS route: ${route} (HTTP 200, ${textLen} chars)`);
    }

    assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(" | ")}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join(" | ")}`);
    console.log("PASS consoleErrors=0, pageErrors=0");
  } catch (err) {
    console.error("E2E failed. Server logs:\n", serverLogs);
    throw err;
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
