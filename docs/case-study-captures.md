# Case Study Visual Captures & Analysis

This document catalogs every captured visual asset for Sportz, AppForge, StreamMart, and woodnote, maps each to its engineering story beat, and details the visual curation decisions.

---

## 1. SPORTZ (Sockets Real-Time Telemetry Engine)

### Live Deployment
- **URL**: `https://sportz-rho.vercel.app` (Backend on Render free tier + Neon PostgreSQL)
- **Status**: Live, verified active, connected over WebSocket protocol RFC 6455.

### All Captured Visuals & Analysis
1. `public/projects/sockets/sportz-live-score-update.mp4` & `.webm` (Poster: `sportz-live-score-update-poster.webp`)
   - **What it shows**: 7-second muted screen recording of the live match view as score events fire and win-probability shifts in real time without refreshing.
   - **What it proves to a recruiter**: Demonstrates sub-second end-to-end WebSocket telemetry fanout from API mutation to client UI.
   - **Story beat**: Hook / Result.
2. `public/projects/sockets/sportz-connection-badge.webp`
   - **What it shows**: High-resolution crop of the pulsing green "LIVE CONNECTED" badge in the navigation header.
   - **What it proves to a recruiter**: Shows active duplex connection state lifecycle and heartbeat sweep indicators.
   - **Story beat**: How it works / Decisions.
3. `public/projects/sockets/sportz-match-list.webp`
   - **What it shows**: Responsive grid of live match cards across Football, Cricket, and Basketball with real-time score indicators and filter pills.
   - **What it proves to a recruiter**: Shows multi-sport topic partition architecture where clients can subscribe to specific match rooms.
   - **Story beat**: Problem (isolated topic routing vs global flooding).
4. `public/projects/sockets/sportz-live-match.webp`
   - **What it shows**: The focused match view featuring the active scoreboard, win-probability distribution, and quick simulation controls.
   - **What it proves to a recruiter**: Proves state hydration and live DOM updates driven strictly by server push packets.
   - **Story beat**: How it works.
5. `public/projects/sockets/sportz-commentary-feed.webp`
   - **What it shows**: Timestamped minute-by-minute live commentary stream with event tags (`#BOUNDARY`, `#SIX`, `#WICKET`).
   - **What it proves to a recruiter**: Proves ordered event stream processing and message serialization.
   - **Story beat**: How it works.
6. `public/projects/sockets/sportz-mobile.webp`
   - **What it shows**: Viewport 390×844 capture of the match score view on mobile.
   - **What it proves to a recruiter**: Demonstrates responsive layout and mobile connection recovery behavior.
   - **Story beat**: Result / Decisions (zombie socket sweeps on mobile network drops).

### Visual Selection for Sportz (5 Selected, 1 Dropped)
- **Selected**:
  1. `sportz-live-score-update.mp4` / `.webm` (Hero Hook clip)
  2. `sportz-match-list.webp` (Problem & topic routing)
  3. `sportz-live-match.webp` (How it works main layout)
  4. `sportz-commentary-feed.webp` (Real-time telemetry feed)
  5. `sportz-connection-badge.webp` (Connection lifecycle & heartbeat)
- **Dropped**:
  - `shots/temp-sportz/badge.png` raw uncropped asset: dropped because `sportz-connection-badge.webp` provides the optimized, web-ready crop.
  - Auto-sim modal raw dump: dropped because the focused scoreboard change and commentary feed demonstrate the actual user experience much more clearly without modal clutter.

---

## 2. APPFORGE (AI App Builder & AST Engine)

### Live Deployment
- **URL**: `https://appforge-studios.vercel.app` (Next.js 15, Vercel Edge Runtime, Groq LPU)
- **Status**: Live, verified active.

### All Captured Visuals & Analysis
1. `public/projects/appforge/appforge-prompt-to-app.mp4` & `.webm` (Poster: `appforge-prompt-to-app-poster.webp`)
   - **What it shows**: 8-second clip of natural language prompt input ("Generate a fleet logistics dashboard...") streaming into typed React components.
   - **What it proves to a recruiter**: Demonstrates streaming token ingestion from Groq LPUs directly into an AST renderer with zero eval().
   - **Story beat**: Hook / Result.
2. `public/projects/appforge/appforge-prompt-input.webp`
   - **What it shows**: Complete workspace capture of the AI Copilot modal with natural language prompt input and live canvas generation.
   - **What it proves to a recruiter**: Shows the prompt input boundary alongside the streaming generation workspace.
   - **Story beat**: The Problem / Hook.
3. `public/projects/appforge/appforge-editor-view.webp`
   - **What it shows**: Code editor panel displaying the validated JSON AST tree (`app`, `pages`, `components`, typed props).
   - **What it proves to a recruiter**: Proves structured metadata output and Zod boundary validation rather than unsafe raw JavaScript code strings.
   - **Story beat**: How it works (AST vs raw eval).
4. `public/projects/appforge/appforge-app-preview.webp`
   - **What it shows**: Right-hand canvas displaying the mounted React interface with operational metrics, status tables, and action buttons.
   - **What it proves to a recruiter**: Demonstrates deterministic DOM primitive rendering from a verified component registry.
   - **Story beat**: How it works / Decisions.
5. `public/projects/appforge/appforge-generating.webp`
   - **What it shows**: Live compilation transition state while tokens are streaming and validating.
   - **What it proves to a recruiter**: Shows edge streaming pipeline handling chunked transfers without blocking.
   - **Story beat**: Decisions (Edge runtime over buffered lambdas).
6. `public/projects/appforge/appforge-mobile.webp`
   - **What it shows**: Viewport 390×844 capture of the builder and rendered app on mobile.
   - **What it proves to a recruiter**: Demonstrates responsive canvas scaling on constrained viewports.
   - **Story beat**: Result.

### Visual Selection for AppForge (5 Selected, 1 Dropped)
- **Selected**:
  1. `appforge-prompt-to-app.mp4` / `.webm` (Hero Hook clip)
  2. `appforge-prompt-input.webp` (Prompt ingestion & problem framing)
  3. `appforge-editor-view.webp` (Structured JSON AST specification)
  4. `appforge-app-preview.webp` (Safe React component registry render)
  5. `appforge-generating.webp` (Edge streaming state)
- **Dropped**:
  - `shots/appforge-initial.png` full page landing dump: dropped because the builder interface (`appforge-editor-view.webp` and `appforge-app-preview.webp`) directly showcases the core product engineering rather than marketing copy.

---

## 3. STREAMMART (Distributed E-Commerce Microservices)

### Environment & Architecture Status
- **Status**: Backend event-driven microservices architecture (Node.js, Apache Kafka, PostgreSQL Outbox, Docker Compose).
- **Repo-Grounded Visual Policy**: Docker was not run to produce fake logs. In accordance with honesty rules, no fake terminal windows, simulated logs, or faux live outputs are permitted.
- **Deletions**:
  1. `stream-mart-outbox-terminal.webp`: DELETED. Generated artificially from `public/projects/stream-mart-flow.html` via Playwright crop without running real microservices.
  2. `stream-mart-mobile.webp`: DELETED. Generated artificially from mobile viewport crop of `stream-mart-flow.html`.
- **Allowed Visuals Implemented**:
  1. **Architecture & Transactional Outbox Diagram**: Strictly derived from `StreamMart` codebase verification. Clearly labeled "Diagram" on the page. The diagram highlights the transactional outbox flow exclusively (payment-service owns outbox_events → Kafka topic 'payment-successful' → Order & Analytic consumers; downstream direct Kafka publishes by order-service and email-service are omitted).
     - **Verified Label → Source File Mapping**:
       - **Client Ingress**: `client/src/app/page.jsx#L11` (POST /api/payment with JWT Bearer)
       - **API Gateway (Route & Reverse Proxy)**: `api-gateway/index.js#L13-L24` & `api-gateway/auth.middleware.js#L5-L32` (routes to payment-service:8000)
       - **Payment Service Endpoint (DB Tx Initiator)**: `payment-service/index.js#L33-L57` (`app.post("/")` initiates `db.transaction()` inserting into `payments` & `outbox_events`)
       - **Outbox Schema (Table Owner)**: `payment-service/db/schema.js#L11-L17` (`outbox_events` table)
       - **Relay Worker (Host & Loop)**: `payment-service/worker.js#L21-L61` (started in `payment-service/index.js#L74`, polls unpublished events every 5s and publishes to Kafka)
       - **Kafka Message Broker**: `kafka/admin.js#L13-L15` (Topic: `payment-successful`)
       - **Order Service Consumer**: `order-service/index.js#L25-L54` (subscribes to `payment-successful`, persists order to DB)
       - **Analytic Service Consumer**: `analytic-service/index.js#L21-L40` (subscribes to `payment-successful`, logs cart telemetry)
  2. **Real Code Excerpts with Copy**: Displayed in `InteractiveArchitecture.tsx` and `StreamMartDiagram.tsx` with file paths, syntax highlighting, and clipboard copy buttons. These replace all fake terminal windows.
     - Outbox write inside DB transaction: `payment-service/index.js#L33-L57`
     - Relay/publisher worker loop: `payment-service/worker.js#L21-L61`
     - Kafka topic administrator: `kafka/admin.js#L10-L19`
     - Async Order consumer: `order-service/index.js#L25-L54`
     - API Gateway reverse proxy: `api-gateway/index.js#L13-L24`
  3. **Sample Output Check**: Checked `d:\Projects\StreamMart\README.md`. It contains no sample CLI/terminal output, so no quotes were fabricated.
  4. **Outage Drill Film** (`stream-mart-demo.mp4` / `.webm`, poster `stream-mart-demo-poster.webp`): a drawn diagram, labelled "Diagram · StreamMart has no UI" in every frame. Source: `scripts/streammart-film/film.html`, rendered frame by frame with `node scripts/generate-streammart-demo.mjs`. It has no terminal window and no log output. The one line of code it quotes changes with the step: `docker stop streammart-kafka` and `docker start streammart-kafka` (both run by `scripts/test-outbox-outage.js`) and `LIMIT 50 FOR UPDATE SKIP LOCKED` (`payment-service/worker.js`).
     - **Figures on screen → source**: 500 checkouts accepted with HTTP 200 in 2.21s while Kafka is stopped, 0 orders while it is down, 500 orders 31.1s after recovery, 0 lost, 0 duplicates, 2 relays. All from the README table "Resilience & Fault-Tolerance Verification", row `scripts/test-outbox-outage.js`.
     - **Drawn, not measured**: the counters between 0 and 500 and the pace of the film. One bar in a bin stands for 50 rows, the relay's batch size.
     - The same film plays on the home page card, on /projects (first view, with "Step by step" beside it) and on /work/stream-mart. With reduced motion each shows the poster, which is the film's closing frame.

---

## 4. WOODNOTE (Interface Sounds, npm Package)

### Live Demo
- **URL**: `https://vpn-cli.github.io/woodnote/` (GitHub Pages, deployed from the package's repo)
- **Captured**: 2026-12-23, with woodnote 1.0.0 on npm and the repo at commit `e93f5cc` (tag `v1.0.0`).
- **Version shown**: 1.0.0, which the site runs (`^1.0.0`). When a later version changes a figure, take it from the repo's README and CI (sizes, test count, how a release runs) and record the demo again.

### Captured Files
All of them come from one visit, made by `node scripts/record-woodnote-demo.mjs`. Run it again when the demo page changes, then run `node scripts/og-images.mjs` so the link preview uses the new poster. The clip is recorded in a 960 px wide window, so the demo's one column fills the frame; the stills are taken at 1200 px, where the demo sets its controls three across.
1. `public/projects/woodnote/woodnote-demo.mp4` & `.webm` (Poster: `woodnote-demo-poster.webp`)
   - The bars struck on wood, glass, felt and chip, three sounds played by name under "Every sound", then a segmented control and a rating under "It reads your markup". It starts and ends on the bars, so it loops.
   - Every press is a real one on the real page. The recorder adds one thing: the pointer, drawn where the real mouse is, because a headless browser shows none. The clip has no sound.
2. `woodnote-kits.webp`: the bars with the kit, key and scale controls.
3. `woodnote-every-sound.webp`: the list of all 39 sounds.
4. `woodnote-markup.webp`: the demo's controls under "Presses and choices".
5. `woodnote-own-sounds.webp`: the `defineSound` example with its code.
6. `woodnote-hero.webp`: the top of the page. Captured, not shown on the site yet.

### Where the figures come from
- **39 sounds, 4 kits, 3 scales, 12 keys**: `SOUND_NAMES`, `KIT_NAMES` and `SCALE_NAMES` in the published package, and README.md.
- **8.8 kB, 11.4 kB, 12.5 kB**: the Performance table in README.md at `v1.0.0`, measured by `npm run size` (`scripts/size.mjs`: esbuild, gzip level 9, 1 kB = 1000 bytes). **The earlier 19 kB**: the message of commit `fa5f86b`, which first measured the sizes.
- **124 tests**: GitHub Actions run 51298675517 (Release, for `v1.0.0` at `e93f5cc`), job `checks / test`: `tests 124`, `pass 124`. That is 75 tests in Node and the 49 browser tests in Chrome. Jobs `checks / other-browsers (firefox)` and `(webkit)`: `tests 49`, `pass 47`, `skipped 2` (Chrome only).
- **949 lines removed, 13 added, 77 lines of press rules**: `git show --numstat a0fa32f` in this repo, the commit that moved the portfolio onto the package.
- **5 to 12 dB, 13 dB, 100 ms, half a second**: the messages of commits `9b8c00e` and `8fec82d` and the code they changed.
- **Bug receipts**: the four records in `data/bug-commits.ts`, printed by `node scripts/bug-commit.mjs D:/Projects/woodnote <hash> <file> <lines>`.
- **Code excerpts**: copied from `src/attach.ts`, `src/cues.ts`, `src/tuning.ts`, `src/synth.ts` and README.md at `e93f5cc` (`v1.0.0`).
- **Next step**: listening to every kit on the package's `/review/` page comes from the rating the user asked Claude to act on (2026-12-23), and the rule that a noticeable sound change waits for a major version from the README's Versioning section at `v1.0.0`.
- **The theme's colours**: the demo's wood bars, `--mat-lo #93603c` to `--mat-hi #d39f72`.
