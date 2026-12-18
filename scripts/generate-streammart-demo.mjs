// Renders the StreamMart diagram stills and the short architecture video.
// StreamMart has no UI, so both are labelled as diagrams. Every figure on screen
// comes from the StreamMart README: 48.42/s baseline and 87.88/s with 6 partitions
// (order drain), 319.53/s with eachBatch in all three services (full 3-service
// drain, 100 VUs), and the 500-checkout outage drill.
//
// Run from the project root: node scripts/generate-streammart-demo.mjs
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const FLOW_HTML_PATH = path.join(ROOT, "public/projects/stream-mart-flow.html");
const OUT_DIR = path.join(ROOT, "public/projects/stream-mart");
const VID_DIR = path.join(ROOT, "public/videos/stream-mart");
const TMP = path.join(os.tmpdir(), "streammart-demo");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(VID_DIR, { recursive: true });
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// 1. Animated diagram (1440x900), stepped by Playwright and recorded
const animHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1440px; height: 900px;
      background: #0a0b10;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #f1f5f9;
      padding: 28px;
      overflow: hidden;
    }
    .shell {
      width: 100%; height: 100%;
      background: #11131b;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 20px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .topbar {
      height: 54px;
      background: #161924;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      padding: 0 24px;
      display: flex; align-items: center; justify-content: space-between;
    }
    .dots { display: flex; gap: 8px; }
    .dot { width: 12px; height: 12px; border-radius: 50%; }
    .top-title { font-family: ui-monospace, monospace; font-size: 14px; color: #e2e8f0; }
    .badge-diagram {
      font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700;
      padding: 4px 12px; border-radius: 6px; letter-spacing: 0.06em;
      background: rgba(59,130,246,0.16); color: #93c5fd; border: 1px solid rgba(59,130,246,0.35);
    }
    .main {
      flex: 1; padding: 24px 28px; display: flex; flex-direction: column; gap: 18px;
    }
    .phase-bar {
      display: flex; align-items: center; justify-content: space-between;
      background: #171b27; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
      padding: 12px 18px;
    }
    .phase-title { font-size: 16px; font-weight: 700; color: #f8fafc; }
    .phase-sub { font-size: 13px; color: #94a3b8; margin-top: 2px; }
    .phase-pill {
      font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700;
      padding: 5px 12px; border-radius: 999px;
      background: rgba(16,185,129,0.14); color: #34d399; border: 1px solid rgba(16,185,129,0.3);
    }
    .phase-pill.outage {
      background: rgba(244,63,94,0.15); color: #fda4af; border-color: rgba(244,63,94,0.35);
    }
    .grid {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px;
    }
    .node {
      background: #161a25; border: 1px solid rgba(255,255,255,0.09);
      border-radius: 14px; padding: 16px; transition: all 260ms ease;
    }
    .node.active {
      border-color: #60a5fa; background: #1a2133;
      box-shadow: 0 0 0 1px rgba(96,165,250,0.45);
    }
    .node.down {
      border-color: #f43f5e; background: rgba(244,63,94,0.09);
    }
    .node-k { font-family: ui-monospace, monospace; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; }
    .node-t { font-size: 16px; font-weight: 700; margin-top: 6px; }
    .node-s { font-family: ui-monospace, monospace; font-size: 12px; color: #7dd3fc; margin-top: 6px; }
    .node.down .node-s { color: #fda4af; }
    .bottom-split {
      flex: 1; display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px;
    }
    .terminal {
      background: #0c0e14; border: 1px solid rgba(255,255,255,0.09);
      border-radius: 14px; padding: 16px 20px;
      font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 13px; line-height: 1.65;
      display: flex; flex-direction: column; gap: 6px;
    }
    .t-head {
      font-size: 12px; color: #64748b; padding-bottom: 8px; margin-bottom: 4px;
      border-bottom: 1px solid rgba(255,255,255,0.07);
      display: flex; justify-content: space-between;
    }
    .line { opacity: 0.25; transform: translateY(3px); transition: all 220ms ease; }
    .line.on { opacity: 1; transform: translateY(0); }
    .ok { color: #34d399; }
    .warn { color: #fbbf24; }
    .err { color: #fda4af; }
    .info { color: #93c5fd; }
    .bench {
      background: #151824; border: 1px solid rgba(255,255,255,0.09);
      border-radius: 14px; padding: 18px 20px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .b-title { font-size: 13px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.06em; }
    .bar-wrap { margin-top: 10px; }
    .bar-lbl { display: flex; justify-content: space-between; font-family: ui-monospace, monospace; font-size: 12px; margin-bottom: 6px; }
    .bar-track { height: 12px; background: #0d0f17; border-radius: 999px; overflow: hidden; border: 1px solid rgba(255,255,255,0.06); }
    .bar-fill { height: 100%; border-radius: 999px; transition: width 450ms ease; }
  </style>
</head>
<body>
  <div class="shell">
    <div class="topbar">
      <div class="dots">
        <div class="dot" style="background:#ef4444"></div>
        <div class="dot" style="background:#f59e0b"></div>
        <div class="dot" style="background:#10b981"></div>
      </div>
      <div class="top-title">StreamMart · Architecture Changes &amp; Outage Recovery Demo</div>
      <div class="badge-diagram">Diagram · No UI</div>
    </div>

    <div class="main">
      <div class="phase-bar">
        <div>
          <div class="phase-title" id="ptitle">Phase 1 · Refactored SKIP LOCKED Outbox &amp; eachBatch Pipeline</div>
          <div class="phase-sub" id="psub">Single atomic Postgres tx -> 50-row SKIP LOCKED relay -> 1 tx/batch consumers (320/s · 0 lag)</div>
        </div>
        <div class="phase-pill" id="ppill">PIPELINE: 320/s · 0 LAG</div>
      </div>

      <div class="grid">
        <div class="node active" id="n-gw">
          <div class="node-k">1. API Gateway (:8085)</div>
          <div class="node-t">Keep-Alive + JWT</div>
          <div class="node-s" id="s-gw">HTTP Keep-Alive · 32-char secret</div>
        </div>
        <div class="node active" id="n-pay">
          <div class="node-k">2. Payment Outbox (:8000)</div>
          <div class="node-t">Postgres 16 + Relay</div>
          <div class="node-s" id="s-pay">/health: 200 · SKIP LOCKED</div>
        </div>
        <div class="node active" id="n-kfk">
          <div class="node-k">3. Apache Kafka 3.7</div>
          <div class="node-t">KRaft Broker</div>
          <div class="node-s" id="s-kfk">Topics + payment-successful.DLQ</div>
        </div>
        <div class="node active" id="n-con">
          <div class="node-k">4. Downstream Consumers</div>
          <div class="node-t">Order · Email · Analytic</div>
          <div class="node-s" id="s-con">eachBatch · 0 msgs lag @ 30s</div>
        </div>
      </div>

      <div class="bottom-split">
        <div class="terminal">
          <div class="t-head">
            <span>npm run demo:outage &amp; scripts/test-poison-batch.js</span>
            <span id="clock">t = 0.0s</span>
          </div>
          <div class="line on info" id="l1">$ npm run demo:outage  # verified CI fault drill</div>
          <div class="line" id="l2">[Step 1] Gateway keep-alive + 20 shopper JWTs ready (/health: 200 OK)</div>
          <div class="line err" id="l3">[Step 2] docker stop streammart-kafka -> Broker OFFLINE | /relay-status: 503</div>
          <div class="line warn" id="l4">[Step 3] Sent 20 checkouts during outage -> 20/20 HTTP 200 (0 orders yet)</div>
          <div class="line info" id="l5">[Step 4] Outbox DB buffer: 20 pending rows persisted in PostgreSQL</div>
          <div class="line ok" id="l6">[Step 5] docker start streammart-kafka -> healthcheck healthy -> relay drains!</div>
          <div class="line ok" id="l7">[SUCCESS] Outbox drained · Orders: 20/20 · Emails: 20/20 · Duplicates: 0</div>
          <div class="line ok" id="l8">[DLQ TEST] Poison msg isolated to payment-successful.DLQ; 49/49 valid OK</div>
        </div>

        <div class="bench">
          <div>
            <div class="b-title">100-VU Full-Drain Benchmark</div>
            <div class="bar-wrap">
              <div class="bar-lbl"><span>Baseline (eachMessage)</span><span>48.42 /s · 7,420 lag</span></div>
              <div class="bar-track"><div class="bar-fill" style="width: 15%; background: #64748b;"></div></div>
            </div>
            <div class="bar-wrap">
              <div class="bar-lbl"><span>6 Partitions Concurrent</span><span>87.88 /s · 7,912 lag</span></div>
              <div class="bar-track"><div class="bar-fill" style="width: 27%; background: #f59e0b;"></div></div>
            </div>
            <div class="bar-wrap">
              <div class="bar-lbl"><span style="color:#93c5fd;font-weight:700">Final (eachBatch in all 3 services)</span><span style="color:#34d399;font-weight:700">319.53 /s · 0 lag</span></div>
              <div class="bar-track"><div class="bar-fill" id="bfinal" style="width: 100%; background: #3b82f6;"></div></div>
            </div>
          </div>

          <div style="padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.08); font-family: ui-monospace, monospace; font-size: 12px; color: #94a3b8; display:flex; justify-content:space-between;">
            <span>500/500 Outage Drill (CI):</span>
            <span style="color:#34d399;font-weight:700">2.21s queued -> 31.1s drained</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(TMP, "anim.html"), animHtml);

const browser = await chromium.launch({ channel: "msedge", headless: true });

// A. Stills of the diagram page, 1600x900 at 2x
{
  const p = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file:///" + FLOW_HTML_PATH.replace(/\\/g, "/"));
  await p.waitForTimeout(400);
  const rawPng = path.join(ROOT, "public/projects/stream-mart.png");
  await p.screenshot({ path: rawPng });
  await p.close();

  execSync(`ffmpeg -y -i "${rawPng}" -vf "scale=1600:900" -q:v 90 "${path.join(OUT_DIR, "stream-mart-diagram.webp")}"`);
  execSync(`ffmpeg -y -i "${rawPng}" -vf "scale=1600:900" -q:v 90 "${path.join(OUT_DIR, "stream-mart-event-flow.webp")}"`);
  execSync(`ffmpeg -y -i "${rawPng}" -vf "scale=1600:900" -q:v 92 "${path.join(ROOT, "public/projects/teaser-stream-mart.webp")}"`);
  execSync(`ffmpeg -y -i "${rawPng}" -vf "scale=1600:900" "${path.join(ROOT, "public/projects/teaser-stream-mart.png")}"`);
  console.log("Static StreamMart snapshots regenerated!");
}

// B. Record the animated diagram
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    recordVideo: { dir: TMP, size: { width: 1440, height: 900 } },
  });
  const p = await ctx.newPage();
  await p.goto("file:///" + path.join(TMP, "anim.html").replace(/\\/g, "/"));
  await p.waitForTimeout(800);

  // Beat 1: Healthy gateway + SKIP LOCKED outbox -> eachBatch (1.5s)
  await p.evaluate(() => {
    document.getElementById("clock").textContent = "t = 1.2s";
    document.getElementById("l2").classList.add("on");
  });
  await p.waitForTimeout(1600);

  // Beat 2: Simulate Kafka broker outage while checkout stays 200 OK (2.6s)
  await p.evaluate(() => {
    document.getElementById("clock").textContent = "t = 3.0s";
    document.getElementById("ptitle").textContent = "Phase 2 · Kafka Broker Stopped -> Postgres Outbox Absorbs Spike";
    document.getElementById("psub").textContent = "/health stays 200 OK while /relay-status returns 503; 100% checkouts persisted safely";
    const pill = document.getElementById("ppill");
    pill.textContent = "KAFKA OFFLINE · /health: 200 · /relay-status: 503";
    pill.classList.add("outage");
    document.getElementById("n-kfk").classList.remove("active");
    document.getElementById("n-kfk").classList.add("down");
    document.getElementById("s-kfk").textContent = "BROKER STOPPED · relay retrying";
    document.getElementById("s-pay").textContent = "Queuing in outbox_events (20/20)";
    document.getElementById("l3").classList.add("on");
  });
  await p.waitForTimeout(1200);
  await p.evaluate(() => {
    document.getElementById("clock").textContent = "t = 4.4s";
    document.getElementById("l4").classList.add("on");
    document.getElementById("l5").classList.add("on");
  });
  await p.waitForTimeout(1600);

  // Beat 3: Kafka restarted -> SKIP LOCKED relays drain + eachBatch zero-loss (2.4s)
  await p.evaluate(() => {
    document.getElementById("clock").textContent = "t = 6.2s";
    document.getElementById("ptitle").textContent = "Phase 3 · Kafka Restarted -> SKIP LOCKED Relays Drain at Zero Lag";
    document.getElementById("psub").textContent = "Workers drain pending outbox rows automatically with 0 duplicates via processed_events";
    const pill = document.getElementById("ppill");
    pill.textContent = "RECOVERED · 0 LOST · 0 DUPLICATES";
    pill.classList.remove("outage");
    document.getElementById("n-kfk").classList.remove("down");
    document.getElementById("n-kfk").classList.add("active");
    document.getElementById("s-kfk").textContent = "HEALTHY · draining backlog -> 0";
    document.getElementById("s-pay").textContent = "SKIP LOCKED pruned · lag: 0";
    document.getElementById("l6").classList.add("on");
    document.getElementById("l7").classList.add("on");
  });
  await p.waitForTimeout(1800);

  // Beat 4: Poison-pill fallback and the final state (2.0s)
  await p.evaluate(() => {
    document.getElementById("clock").textContent = "t = 8.4s";
    document.getElementById("ptitle").textContent = "Phase 4 · Poison-Pill .DLQ Isolation & 6.6x Full-Pipeline Gain";
    document.getElementById("psub").textContent = "Batch rollback replays 1-by-1: 49/49 valid orders commit, 1 bad payload routed to payment-successful.DLQ";
    document.getElementById("l8").classList.add("on");
  });
  await p.waitForTimeout(450);
  await p.screenshot({ path: path.join(TMP, "poster.png") });
  await p.waitForTimeout(1800);

  await p.close();
  await ctx.close();
}

await browser.close();

// Encode StreamMart demo videos
const webmFiles = fs.readdirSync(TMP).filter((f) => f.endsWith(".webm"));
const rawVid = path.join(TMP, webmFiles[0]);
const outMp4 = path.join(OUT_DIR, "stream-mart-demo.mp4");
const outWebm = path.join(OUT_DIR, "stream-mart-demo.webm");
const outPoster = path.join(OUT_DIR, "stream-mart-demo-poster.webp");

execSync(`ffmpeg -y -ss 0.6 -i "${rawVid}" -an -vf "fps=30,scale=1440:900" -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart "${outMp4}"`);
execSync(`ffmpeg -y -ss 0.6 -i "${rawVid}" -an -vf "fps=30,scale=1440:900" -c:v libvpx-vp9 -crf 30 -b:v 0 "${outWebm}"`);
execSync(`ffmpeg -y -i "${path.join(TMP, "poster.png")}" -vf "scale=1440:900" -q:v 90 "${outPoster}"`);

fs.copyFileSync(outMp4, path.join(VID_DIR, "brag.mp4"));
fs.copyFileSync(outWebm, path.join(VID_DIR, "brag.webm"));
execSync(`ffmpeg -y -i "${path.join(TMP, "poster.png")}" -vf "scale=1440:900" -q:v 90 "${path.join(VID_DIR, "brag.jpg")}"`);

console.log("StreamMart demo video & snapshots DONE:", { outMp4, size: fs.statSync(outMp4).size });
