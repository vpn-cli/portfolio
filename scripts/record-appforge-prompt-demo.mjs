// Records the real AppForge prompt-to-dashboard flow on the live sandbox (no login needed).
// Frames come from a Chrome DevTools screencast at 2x density, with timestamps and event marks,
// so scripts/render-appforge-prompt-demo.mjs can frame the result without touching what it shows.
//
// Usage: node scripts/record-appforge-prompt-demo.mjs <light|dark>
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const URL = "https://appforge-studios.vercel.app/builder/demo";
const PROMPT =
  "Build an online store operations dashboard: two panel stats with area charts for weekly revenue and orders, four stat cards with trends for conversion rate, average order value, refunds and active carts, and a table of recent orders with customer, total and status.";
const THEME = process.argv[2] === "light" ? "light" : "dark";
const VIEW = { width: 1360, height: 850 };
const OUT = path.resolve("shots/appforge-demo", THEME);
const FRAMES = path.join(OUT, "frames");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2, colorScheme: THEME });
// next-themes reads this key, so the sandbox opens in the chosen theme from the first paint.
await context.addInitScript((theme) => localStorage.setItem("theme", theme), THEME);
const page = await context.newPage();

console.log("Opening", URL);
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);

const cdp = await context.newCDPSession(page);
const frames = [];
cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
  const file = `f${String(frames.length).padStart(5, "0")}.jpg`;
  fs.writeFileSync(path.join(FRAMES, file), Buffer.from(data, "base64"));
  frames.push({ file, ts: metadata.timestamp });
  try {
    await cdp.send("Page.screencastFrameAck", { sessionId });
  } catch {}
});

const marks = {};
const mark = (name) => {
  marks[name] = Date.now() / 1000;
  console.log("mark", name);
};

// Panel rectangles in CSS pixels, found from their visible headings.
async function rectOf(headingText, minW, minH) {
  return page.evaluate(
    ({ headingText, minW, minH }) => {
      const els = Array.from(document.querySelectorAll("body *"));
      const heading = els.find(
        (el) => el.children.length === 0 && el.textContent && el.textContent.trim() === headingText
      );
      let node = heading;
      while (node && node !== document.body) {
        const r = node.getBoundingClientRect();
        if (r.width >= minW && r.height >= minH) return { x: r.x, y: r.y, w: r.width, h: r.height };
        node = node.parentElement;
      }
      return null;
    },
    { headingText, minW, minH }
  );
}

await cdp.send("Page.startScreencast", {
  format: "jpeg",
  quality: 92,
  maxWidth: VIEW.width * 2,
  maxHeight: VIEW.height * 2,
  everyNthFrame: 1,
});
mark("start");
await page.waitForTimeout(1400);

// Open Copilot the way a person would: the header button.
mark("open");
await page.getByRole("button", { name: "Open Copilot chat" }).click();
const input = page.getByPlaceholder(/Ask Copilot/i).first();
await input.waitFor({ state: "visible", timeout: 10000 });
await page.waitForTimeout(700);
const copilotRect = await rectOf("AppForge Copilot", 300, 300);

mark("typeStart");
await input.click();
await input.pressSequentially(PROMPT, { delay: 24 });
mark("typeEnd");
await page.waitForTimeout(450);
await input.press("Enter");
mark("submit");

try {
  await page.getByText("Components compiled and applied to your config.").first().waitFor({ timeout: 60000 });
} catch (err) {
  // Keep what Copilot answered instead, so a failed take can be diagnosed.
  await page.screenshot({ path: path.join(OUT, "failed.png") });
  const reply = await page.evaluate(() => {
    const panel = Array.from(document.querySelectorAll("body *")).find(
      (el) => el.children.length === 0 && el.textContent && el.textContent.trim() === "AppForge Copilot"
    );
    let node = panel;
    for (let i = 0; i < 6 && node; i++) node = node.parentElement;
    return node ? node.innerText.slice(-600) : "(Copilot panel not found)";
  });
  console.error("Copilot did not report success. Last panel text:\n" + reply);
  await browser.close();
  throw err;
}
mark("ready");
await page.waitForTimeout(1300);
const previewRect = await rectOf("Preview", 600, 400);

// Close Copilot and fold the config editor away, so the generated app gets the full width.
mark("collapse");
await input.press("Escape");
await page.waitForTimeout(250);
if (await input.isVisible()) {
  await page.getByRole("button", { name: /collapse copilot|close copilot/i }).first().click();
}
await page.waitForTimeout(300);
await page.getByRole("button", { name: "Collapse Config Editor to slim rail" }).click();
await page.waitForTimeout(1100);
mark("wide");

// The mock browser frame that holds the generated app, found from its address bar.
const appFrameRect = await page.evaluate(() => {
  const label = Array.from(document.querySelectorAll("body *")).find(
    (el) => el.children.length === 0 && (el.textContent || "").trim().startsWith("appforge-studios.vercel.app")
  );
  let node = label;
  while (node && node !== document.body) {
    const r = node.getBoundingClientRect();
    if (r.width >= 600 && r.height >= 300) return { x: r.x, y: r.y, w: r.width, h: r.height };
    node = node.parentElement;
  }
  return null;
});
await page.waitForTimeout(4200);
mark("end");

await cdp.send("Page.stopScreencast");
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(OUT, "final.png") });

const first = frames[0]?.ts ?? marks.start;
const rel = (t) => Number((t - first).toFixed(3));
fs.writeFileSync(
  path.join(OUT, "timeline.json"),
  JSON.stringify(
    {
      view: VIEW,
      prompt: PROMPT,
      frames: frames.map((f) => ({ file: f.file, t: rel(f.ts) })),
      marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, rel(v)])),
      theme: THEME,
      rects: { copilot: copilotRect, preview: previewRect, appFrame: appFrameRect },
    },
    null,
    2
  )
);

console.log(`Frames: ${frames.length}, generation took ${(marks.ready - marks.submit).toFixed(1)}s`);
console.log("Rects:", JSON.stringify({ copilotRect, previewRect, appFrameRect }));
await browser.close();
