# Analytics & Event Taxonomy

This document describes the analytics implementation, event taxonomy, data privacy measures, and bot protection architecture for the portfolio.

## Core Design Principles

1. **Performance First**:
   - PostHog is loaded after the page is interactive via `requestIdleCallback` (with a 1500ms fallback `setTimeout`).
   - All events fired prior to PostHog initialization are queued in-memory and flushed automatically upon initialization.
   - All event captures are fire-and-forget; never awaited inside UI click handlers.
   - Internal navigation clicks (`nav_click`) are deferred via `queueMicrotask` until after route transition wipe animations begin.
   - First Load JS impact is minimal. Session replay is on (`ENABLE_REPLAY = true`) for every session, with every input masked (`maskAllInputs: true`); the recorder loads after PostHog, through `/ingest/static`. The code sets no sample rate, so sampling is controlled from the PostHog project's Session replay settings (none by default). The free tier covers 5,000 recordings a month. Recordings also need "Record user sessions" switched on in the PostHog project settings. Mochi is a WebGL canvas, so replays show the page around it but not the canvas.

2. **Data Privacy & Bot Hygiene**:
   - `respect_dnt: true` honors visitor Do Not Track preferences.
   - `person_profiles: "always"`: every visitor gets a profile in PostHog's People list (all their visits, first referrer, location, device), tied to an anonymous id kept in their browser. Nobody is named unless they identify themselves.
   - Obvious bot visits (`navigator.webdriver === true`) set `is_bot_suspect: true` and are skipped from tracking.
   - **Owner visits**: opening any page with `?me=1` marks that browser as Vipin's (`localStorage` key `portfolio:me`). From then on neither PostHog nor Vercel Web Analytics records it (`lib/owner-visit.ts`, `components/providers/VercelAnalytics.tsx`). `?me=0` undoes it. The switch is removed from the address bar once read.
   - Zero IP addresses, cookies, or personal identifiers are stored in the database.
   - Localhost and non-production tracking are suppressed unless `NEXT_PUBLIC_POSTHOG_DEBUG=true`.
   - **Footer Privacy Disclosure**: The contact panel's footer (home and About) says *"This site records visits, including IP addresses and clicks."* Keep it true when what is collected changes.
   - **PostHog IP Handling & Anonymization**: PostHog by default uses client IP for geographic enrichment (`$geoip_country_name`, etc.) and attaches `$ip`. That toggle, **"Discard client IP data"** under *Project Settings > Privacy*, is currently off, so PostHog stores `$ip` on each event. Switching it on drops the IP after GeoIP enrichment. Our application database ([Neon PostgreSQL](file:///d:/Projects/portfolio/lib/db)) stores zero IP addresses or personal identifiers.

3. **Ingest Reverse Proxy**:
   - Routed via Next.js `/ingest` rewrite to avoid ad-blockers and protect client analytics data flow.
   - Preserves visitor geolocation data (`$geoip_country_name`, `$geoip_city_name`).

4. **Readable Errors**:
   - Production builds upload their source maps to PostHog through `@posthog/nextjs-config` (`next.config.mjs`), so error reports show real file names and lines. The maps are deleted from the build after the upload, so they are never served.
   - It runs only when `POSTHOG_API_KEY` (a personal API key with *error tracking: write*) and `POSTHOG_PROJECT_ID` are set, which belongs in Vercel's production environment. A failed upload is logged and doesn't stop the deploy.

---

## Event Taxonomy

All events are strictly typed in `lib/analytics.ts`. TypeScript enforces type correctness for event names and property shapes.

| Event Name | Trigger / When it Fires | Properties | Description |
| :--- | :--- | :--- | :--- |
| `$pageview` | Fired once per route change (including back/forward navigation) by `PageViewTracker`. | `route_label: string`<br>`page_type: "home" \| "about" \| "projects" \| "work" \| "case_study" \| "resources" \| "not_found"`<br>`$current_url: string` | Core page view metric enriched with human-readable route label and categorized page type. |
| `nav_click` | Internal navigation links clicked inside `TransitionLink` (deferred via `queueMicrotask`). | `from_path: string`<br>`to_path: string`<br>`location: string`<br>`label: string`<br>`referrer_domain?: string` | Tracks internal user flow between pages. `location` indicates the calling component (`intro_tile`, `about_tile`, `avatar_tile`, `selected_work`, `all_projects`, `case_study_nav`, `back_link`, `about_hero`, `about_workbench`, `about_principles`, `resources_tile`, `home_fun` and `projects_fun` for the "Made for fun" room, `case_study_switch` for the switch between the two pages of punkrose, `case_study_system` for the link on the system sheet of its design page, `inline`; `about_built_with` and `about_timeline` removed). `label` is resolved via `trackLabel -> aria-label -> title -> first heading -> first text node`. `from_path` is the originating in-app path. On direct entries, `referrer_domain` is included. |
| `outbound_click` | Outbound external links clicked in `TransitionLink` or direct links (GitHub, LinkedIn, Résumé, Mail, Live Demos). | `destination: "github" \| "linkedin" \| "resume" \| "email" \| "project_live" \| "project_repo" \| "other"`<br>`url: string`<br>`location: string`<br>`label?: string` | Measures outbound engagement. `destination` categorizes the target destination. Includes readable label. |
| `project_preview` | Active preview changes in "Selected work" bento tile (hover, focus, or auto-advance). | `project: string` | Measures teaser engagement. Debounced to at most once per project per page view. |
| `project_open` | Case study page opened (`/work/[slug]`) on component mount. | `project: string`<br>`from_path: string`<br>`referrer_domain?: string` | Tracks case study entry. `from_path` uses previous in-app path tracked by `RouteTransitionProvider`, or `"external"` on direct landing (with `referrer_domain` from `document.referrer` or `"direct"`). |
| `email_copy` | User clicks the "Copy email" button in `ContactPanel`. | `location: string` | Captures email copy actions with specific origin (`home_contact`, `about_contact`). |
| `theme_toggle` | User toggles color theme between dark and light mode. | `to: "light" \| "dark"` | Tracks theme preference changes. |
| `byte_viewed` | Fired once per visit, one second after the mascot has stepped into the corner (deferred via `requestIdleCallback`). | _(none)_ | Counts visits in which the mascot was seen. The `byte_*` events keep the mascot's first name, so earlier data stays comparable. |
| `byte_scene_loaded` | Fired once per visit when the 3D scene finishes rendering its first frame (deferred via `requestIdleCallback`). | `load_ms: number` | Measures 3D scene loading latency in whole milliseconds from its mount to the first rendered frame. |
| `byte_scene_failed` | Fired once per page view if WebGL is unavailable or if the 3D scene throws while loading (deferred via `requestIdleCallback`). | `reason: "no_webgl" \| "load_error"` | Reports rendering incompatibilities or loading exceptions. The mascot is then shown as an SVG drawing. |
| `story_step` | A visitor steers the story: next line or chapter, stop, resume, or reading aloud on and off. | `action: "next" \| "quiet" \| "resume" \| "voice_on" \| "voice_off"`<br>`chapter: string` | Shows which chapters people follow and where they stop. `chapter` is the path and chapter id, such as `/about#desk`. |
| `byte_pat_batch` | Batch of pats sent to `/api/pats` (flushed at most once per 3s or on pagehide). | `count: number`<br>`session_total: number` | Aggregated pat reporting. Avoids firing high-frequency single-pat events to save bandwidth and event limits. |
| `case_study_read` | User navigates away or closes a case study page after reading. | `project: string`<br>`max_scroll_pct: number` | Fired on unmount or `pagehide` only if user scrolled deeper than 25% of the case study. |
| `artwork_view` | The full view on the About page opens on an artwork, or steps to one, from the desk or the gallery (once per piece per page view). | `artwork: string` | Measures individual artwork engagement and exploration depth. Property `artwork` holds the piece slug. |
| `crawler_visit` | Sent from the server by `middleware.ts` when a known crawler or link-preview bot loads a page (production deployment only). | `crawler: string`<br>`kind: "search" \| "ai_crawler" \| "ai_answer" \| "link_preview"`<br>`path: string`<br>`country: string` | Shows who reads, indexes and shares the site, which browser analytics can't see. `distinct_id` is `crawler:<name>`, with no person profile. See *Server-side Crawler Log* below. |

---

## Heatmap & Autocapture Annotation

Every link and clickable card includes:
```html
data-ph-capture-attribute-location="<location_name>"
```
This enables PostHog heatmaps, rage-click recordings, and autocapture funnels to filter actions by UI location without relying on brittle DOM selectors.

---

## Server-side Crawler Log

Crawlers and link-preview bots don't run JavaScript, so neither PostHog in the browser nor Vercel Analytics records them. `middleware.ts` checks the user agent of every page load against the table in `lib/crawlers.ts` and sends a `crawler_visit` event straight to PostHog's capture endpoint (`/i/v0/e/`) for each match. The event goes out after the response, through `event.waitUntil`, so the page is never held up.

| `kind` | Agents | What a hit means |
| :--- | :--- | :--- |
| `link_preview` | LinkedInBot, Slackbot, Discordbot, WhatsApp, TelegramBot, Twitterbot, facebookexternalhit | Someone pasted the link into that app. The apps cache previews, so repeat shares of the same link may not show up. |
| `ai_answer` | ChatGPT-User, Claude-User, Perplexity-User; OAI-SearchBot, Claude-SearchBot, PerplexityBot | The `-User` agents fetched the page live to answer someone's question. The others index pages for AI search answers. |
| `ai_crawler` | GPTBot, ClaudeBot, CCBot, Bytespider, Amazonbot, meta-externalagent | Collecting pages to train models. |
| `search` | Googlebot, Bingbot, DuckDuckBot, Applebot, YandexBot | Search engine indexing. |

- Only `GET` page loads count. `/api`, `/ingest`, build assets, files with an extension and `opengraph-image` routes are skipped, so one link preview counts once. Next.js hides client-side navigation fetches from middleware, so they can't be told apart, but crawlers don't make them: they load pages, they don't click through the app.
- Stored: the agent's name, its `kind`, the path (no query string), and the country from `x-vercel-ip-country`. No IP address and no full user agent.
- Events are sent only when `VERCEL_ENV === "production"` and `NEXT_PUBLIC_POSTHOG_KEY` is set. Locally and on preview deployments the middleware logs `[crawler_visit]` with the payload to the server console instead.
- Anyone can send a fake user agent, so these counts are a signal, not proof.

---

## Pats Endpoint Protection & Admin Telemetry

The `/api/pats` route handler is protected against spam and bots using a multi-layered defense:

1. **Origin Header Enforcement**:
   - Rejects non-site origin requests with `403 Forbidden` (allows `localhost` in development).

2. **Input Validation**:
   - Request bodies are strictly validated via Zod: `{ count: z.number().int().min(1).max(25) }`. Rejects non-conforming inputs with `400 Bad Request`.

3. **Public Endpoint Privacy**:
   - `GET /api/pats` returns strictly `{ total }`. Region telemetry is never exposed publicly.
   - `GET /api/admin/pats-regions` exposes `pats_daily_region` rows exclusively when authenticated via the `x-admin-key` header matching `ADMIN_KEY` using constant-time comparison (`crypto.timingSafeEqual`). Unauthenticated requests return `404 Not Found` to prevent discovery.

4. **Arcjet Multi-Rule Security Pipeline**:
   - `shield({ mode: "LIVE" })`: Blocks automated scanners, scrapers, and malicious request patterns on both `/api/pats` and `/api/admin/pats-regions`.
   - `detectBot({ mode: "LIVE", allow: [] })`: Blocks all automated agents, bots, and curl clients.
   - `tokenBucket`: Rate limits per client IP with a capacity of 120 tokens, refilling at 60 tokens per 60 seconds. Each pat consumes 1 token (`requested = count`).
   - `dailyCap`: 600 pats per IP per day.
   - Hosting Provider / Datacenter IP rejection: blocks automated cloud/hosting IPs.

5. **Privacy-Preserving Geographic Aggregation**:
   - Geolocation is inferred via Arcjet (`decision.ip`) or edge platform headers (`x-vercel-ip-country`, `x-vercel-ip-city`).
   - Stored in `pats_daily_region`: `{ day, country, region, city, pats, requests }`.
   - Never logs IP addresses, user agents, or individual session IDs.

