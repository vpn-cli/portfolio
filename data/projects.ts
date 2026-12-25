export interface CaseStudyMetricChip {
  value: string;
  label: string;
  howMeasured: string;
  isTodo?: boolean;
  isConfig?: boolean;
}

export interface CaseStudyDecision {
  chosenOver: string;
  tradeoffSummary: string;
  optionsConsidered: string[];
  problemFaced: string;
  fullReasoning: string;
}

export interface CaseStudyBug {
  title: string;
  symptom: string;
  cause: string;
  fix: string;
  commitHash: string;
  commitUrl: string;
  context?: string;
}

export interface ArchitectureNode {
  id: string;
  title: string;
  subtitle: string;
  tech: string;
  role: string;
  screenshotUrl?: string;
  screenshotCaption?: string;
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
    explanation?: string;
  };
}

export interface CaseStudyStarSituation {
  heading: string;
  summary: string;
  constraints: string[];
}

export interface CaseStudyStarTask {
  heading: string;
  summary: string;
  objectives: {
    title: string;
    target: string;
    detail: string;
  }[];
}

export interface CaseStudyStarResultOutcome {
  metric: string;
  before: string;
  after: string;
  source: string;
}

export interface CaseStudyStarResult {
  heading: string;
  summary: string;
  outcomes: CaseStudyStarResultOutcome[];
}

export type CaseStudyFigure =
  | {
      id: string;
      kind: "bar-comparison";
      figureNumber: string;
      title: string;
      caption: string;
      source: string;
      unit: string;
      seriesLabels: string[];
      groups: {
        label: string;
        sublabel?: string;
        tiers?: {
          tierLabel: string;
          bars: {
            label: string;
            value: number;
            displayValue: string;
            note?: string;
            highlight?: boolean;
          }[];
        }[];
        bars?: {
          label: string;
          value: number;
          displayValue: string;
          note?: string;
          highlight?: boolean;
        }[];
      }[];
    }
  | {
      id: string;
      kind: "latency-anatomy";
      figureNumber: string;
      title: string;
      caption: string;
      source: string;
      totalLabel: string;
      totalValue: string;
      segments: {
        label: string;
        valueDisplay: string;
        sharePct: number;
        detail: string;
        tone: "accent" | "secondary" | "muted";
      }[];
      callouts: {
        label: string;
        value: string;
        detail: string;
      }[];
    }
  | {
      id: string;
      kind: "flow-diagram";
      figureNumber: string;
      title: string;
      caption: string;
      source: string;
      lanes: {
        stage: string;
        component: string;
        mechanism: string;
        guarantee: string;
        highlight?: boolean;
      }[];
      branchNote?: {
        trigger: string;
        fallback: string;
        outcome: string;
      };
    };

export interface CaseStudy {
  slug: string;
  title: string;
  hookPitch: string;
  tagline: string;
  category: string;
  year: string;
  role: string;
  timeline: string;
  stack: string[];
  heroClip?: {
    mp4: string;
    webm: string;
    poster: string;
    caption: string;
  };
  problemVisualCaption?: string;
  /** The heading over the figures, for a project whose figures aren't benchmarks. */
  figuresClaim?: string;
  links: {
    demo?: string;
    repo?: string;
    readme?: string;
    coldStartNote?: string;
  };
  metrics: CaseStudyMetricChip[];
  // STAR sections
  situation: CaseStudyStarSituation;
  task: CaseStudyStarTask;
  figures: CaseStudyFigure[];
  result: CaseStudyStarResult;
  // Supporting narrative & interactive inspector fields
  problemClaim: string;
  problemText: string;
  problemComparison: {
    before: { title: string; points: string[] };
    after: { title: string; points: string[] };
  };
  architectureClaim: string;
  architectureText: string;
  architectureNodes: ArchitectureNode[];
  decisionsClaim: string;
  decisionsText: string;
  decisions: CaseStudyDecision[];
  bugsClaim: string;
  bugsText: string;
  bugs: CaseStudyBug[];
  nextStepsClaim: string;
  nextStepsText: string;
  learningStatement: string;
  tryItSteps: string[];
  // Legacy / fallback compat fields
  image: string;
  videoUrl?: string;
  videoPoster?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export const projects: CaseStudy[] = [
  {
    slug: "appforge",
    title: "AppForge",
    hookPitch:
      "I built an AI app builder that turns a prompt into a Zod-validated React component tree, and gives each app its own Postgres tables.",
    tagline:
      "A metadata-driven AI app builder: prompts become Zod-validated React interfaces, and each app's config becomes Postgres tables.",
    category: "Generative AI & App Engine",
    year: "2026",
    role: "Full-Stack Architect",
    timeline: "May 2026 to Nov 2026",
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Groq / Gemini AI SDK",
      "Upstash Redis",
      "Supabase PostgreSQL",
      "Clerk",
      "Motion",
      "Sentry",
      "Tailwind CSS v4",
    ],
    heroClip: {
      mp4: "/projects/appforge/appforge-prompt-to-dashboard-light.mp4",
      webm: "/projects/appforge/appforge-prompt-to-dashboard-light.webm",
      poster: "/projects/appforge/appforge-prompt-to-dashboard-light-poster.webp",
      caption:
        "Recorded in the live sandbox: one Copilot prompt becomes area-chart stats, trend cards and an orders table, validated and rendered in the preview.",
    },
    problemVisualCaption:
      "Unchecked JSX eval() versus strict Zod AST validation and whitelisted DDL.",
    links: {
      demo: "https://appforge-studios.vercel.app",
      repo: "https://github.com/vpn-cli/appforge",
      readme: "https://github.com/vpn-cli/appforge#readme",
    },
    metrics: [
      {
        value: "81.4%",
        label: "Full layout pass rate",
        howMeasured:
          "EVALS.md: 48/59 completed non-429 prompts passed all 3 layout criteria on Groq openai/gpt-oss-120b (100% on Dashboards 19/19 & CRUD 18/18). Measured on 18 November 2026, before the schemas became strict.",
      },
      {
        value: "92.8%",
        label: "Component node validity",
        howMeasured:
          "EVALS.md: 141 of 152 evaluated AST component nodes passed per-component Zod schema validation via validateComponentNode(). Measured on 18 November 2026, before the schemas became strict.",
      },
      {
        value: "46 → 86",
        label: "Mobile Lighthouse performance",
        howMeasured:
          "Mobile Lighthouse performance on the landing page, before and after rebuilding it around a real demo: 46 → 86, with LCP down from 7.3s to 1.2s.",
      },
    ],
    situation: {
      heading: "Raw LLM code generation breaks UIs and multi-tenant isolation",
      summary:
        "Streaming raw JSX from an LLM into an iframe fails on minor syntax hallucinations, exposes cross-site scripting risks, and stalls when primary inference keys hit rate limits. Earlier iterations also shipped unvalidated DDL helpers, an unused Upstash Kafka dependency, and a third-party shader library that inflated landing bundle weight.",
      constraints: [
        "Executing model-written JSX with eval() causes white-screen crashes on malformed syntax",
        "Mid-stream fallback between two LLMs corrupts JSON output by concatenating tokens from different models",
        "Dynamic schema sync must never allow DROP TABLE, SQL injection, or cross-tenant table reads",
        "Client bundle and main-thread motion must stay responsive under 50ms task budgets",
      ],
    },
    task: {
      heading: "Build a deterministic AST pipeline, harden multi-tenancy, and benchmark every layer",
      summary:
        "Redesign AppForge into a production-hardened runtime: enforce per-component Zod validation, guarantee atomic single-provider streams, lock down dynamic Postgres DDL and table rights, and measure reliability with an automated 100-prompt evaluation suite and 192 tests.",
      objectives: [
        {
          title: "Strict AST & Fallback Boundary",
          target: "0 eval() calls + safe node fallback",
          detail:
            "Validate every Header, Statistic, DataTable, Card, Grid, and ButtonAction node with .strict() Zod schemas and isolate malformed nodes in InvalidNodeFallback.",
        },
        {
          title: "Pre-First-Chunk Multi-Provider Failover",
          target: "Groq primary → Gemini fallback",
          detail:
            "Allow provider failover only before chunk #1 leaves the stream; lock the stream once committed and normalize cache keys in Upstash Redis.",
        },
        {
          title: "Parameterized DDL & Locked Tables",
          target: "192 tests (148 unit + 44 DB)",
          detail:
            "Replace raw SQL string building with format('%I') identifiers, a strict column-type whitelist, no DROP TABLE, and no rights for the public key: only my server can reach the tables.",
        },
      ],
    },
    figures: [
      {
        id: "appforge-evals",
        kind: "bar-comparison",
        figureNumber: "Figure 1",
        title: "Copilot 100-Prompt Evaluation Suite (Groq openai/gpt-oss-120b)",
        caption:
          "Per-category full layout pass rates excluding HTTP 429 rate-limited prompts (59 completed of 67 attempted; 141/152 valid nodes overall). Source: EVALS.md.",
        source: "EVALS.md · scripts/run-evals.mjs",
        unit: "%",
        seriesLabels: ["Full Layout Pass % (Completed)", "Node Validity %"],
        groups: [
          {
            label: "Category Pass Rates (Completed Prompts)",
            bars: [
              {
                label: "Dashboards (19/19)",
                value: 100,
                displayValue: "100.0%",
                note: "48/48 valid nodes · 1 prompt 429-limited",
                highlight: true,
              },
              {
                label: "CRUD Interfaces (18/18)",
                value: 100,
                displayValue: "100.0%",
                note: "46/46 valid nodes · 2 prompts 429-limited",
                highlight: true,
              },
              {
                label: "Overall Non-429 (48/59)",
                value: 81.4,
                displayValue: "81.4%",
                note: "141/152 valid nodes (92.8% node validity)",
                highlight: true,
              },
              {
                label: "Forms (10/20)",
                value: 50,
                displayValue: "50.0%",
                note: "41/50 valid nodes · includes 2 safety refusals",
              },
              {
                label: "Settings (1/2)",
                value: 50,
                displayValue: "50.0%",
                note: "6/8 valid nodes · 5 prompts 429-limited",
              },
            ],
          },
        ],
      },
      {
        id: "appforge-failover-flow",
        kind: "flow-diagram",
        figureNumber: "Figure 2",
        title: "Pre-First-Chunk Failover & Strict Schema/DDL Gate",
        caption:
          "How Copilot prevents mixed-model JSON corruption while isolating per-node errors and securing dynamic Postgres table creation.",
        source: "lib/copilot-pipeline.ts · actions/schema.ts",
        lanes: [
          {
            stage: "1. Ingress",
            component: "POST /api/copilot",
            mechanism: "x-real-ip guest quota + Upstash normalized cache lookup",
            guarantee: "Instant stream on cache hit (7-day TTL)",
          },
          {
            stage: "2. Stream Gate",
            component: "createCopilotStream()",
            mechanism: "Groq primary → Gemini 2.5 Flash failover ONLY pre-chunk #1",
            guarantee: "Zero cross-model token concatenation",
            highlight: true,
          },
          {
            stage: "3. AST Check",
            component: "lib/validation.ts (.strict())",
            mechanism: "Per-component Zod parse + InvalidNodeFallback wrapper",
            guarantee: "A broken part becomes a placeholder, its neighbours stay",
            highlight: true,
          },
          {
            stage: "4. Schema Sync",
            component: "execute_app_ddl RPC",
            mechanism: "format('%I') + type whitelist + all rights taken from the public roles",
            guarantee: "No DROP TABLE; only my server can read, and it checks the owner",
          },
        ],
        branchNote: {
          trigger: "Mid-stream socket drop after chunk #1",
          fallback: "Lock out remaining providers & emit terminal error event",
          outcome: "Client retries cleanly instead of parsing hybrid JSON",
        },
      },
      {
        id: "appforge-perf-anatomy",
        kind: "latency-anatomy",
        figureNumber: "Figure 3",
        title: "UX Polish & Gate (b) Native Shader Performance Budget",
        caption:
          "Measured client runtime numbers after consolidating onto motion/react, removing framer-motion, and replacing @paper-design/shaders-react with NativeMeshShader.",
        source: "context/progress-tracker.md · Gate (b) & Lighthouse runs",
        totalLabel: "Production Desktop Lighthouse Median (vs 88 baseline)",
        totalValue: "91 / 100",
        segments: [
          {
            label: "Desktop Lighthouse Performance (3-run median: 94, 91, 90)",
            valueDisplay: "91 score",
            sharePct: 91,
            detail: "LCP 1.2s · CLS 0 · TBT 290ms (down from 340ms)",
            tone: "accent",
          },
          {
            label: "NativeMeshShader Control Delta (10-run median)",
            valueDisplay: "1.00ms",
            sharePct: 5,
            detail: "Domain-warped FBM fragment shader + KHR_parallel_shader_compile",
            tone: "secondary",
          },
          {
            label: "Copilot Morph Max Main-Thread Task",
            valueDisplay: "23.98ms",
            sharePct: 4,
            detail: "0 long tasks > 50ms during layoutId pill-to-panel morph",
            tone: "muted",
          },
        ],
        callouts: [
          {
            label: "Dependencies Removed",
            value: "3 packages",
            detail: "Dropped framer-motion, @paper-design/shaders-react, and Upstash Kafka.",
          },
          {
            label: "Test Coverage",
            value: "192 tests",
            detail: "148 unit tests + 44 real Postgres RLS & cross-tenant isolation tests.",
          },
          {
            label: "Logo & Theme Contrast",
            value: ">15:1",
            detail: "Inverted solid tile mark + View Transitions 450ms circular theme ripple.",
          },
        ],
      },
    ],
    result: {
      heading: "Verified 81.4% layout reliability, 192 passing tests, and mobile Lighthouse up from 46 to 86",
      summary:
        "AppForge ships a hardened generative pipeline with measurable eval benchmarks, zero-dependency WebGL shaders, a database that answers only to the server, and verified UI polish across light and dark modes.",
      outcomes: [
        {
          metric: "Copilot Layout Accuracy",
          before: "Unchecked JSX strings + legacy type-only check",
          after: "81.4% full layout pass (100% Dashboards/CRUD) · 92.8% node validity",
          source: "EVALS.md (Groq 120b)",
        },
        {
          metric: "Multi-Tenant Security",
          before: "Raw DDL strings & unguarded dev cookie bypass",
          after: "format('%I') whitelist DDL + locked tables + owner check, 44 DB tests",
          source: "vitest --project database",
        },
        {
          metric: "Frontend Performance",
          before: "88 desktop Lighthouse median + 340ms TBT + PolyForm shader dep",
          after: "91 desktop Lighthouse median + 290ms TBT + 1.00ms NativeMeshShader",
          source: "context/progress-tracker.md",
        },
      ],
    },
    problemClaim: "Unchecked code generation crashes UIs and leaks tenant boundaries",
    problemText:
      "Streaming raw JSX into iframes breaks on minor syntax hallucinations, risks script injection, and fails silently when LLM quotas trip or dynamic SQL helpers accept unsanitized identifiers.",
    problemComparison: {
      before: {
        title: "Unrestricted JSX eval() & Legacy DDL",
        points: [
          "LLM outputs raw JSX strings executed in an iframe",
          "Mid-stream model failover concatenates broken JSON fragments",
          "Third-party shader and dual animation libs inflate bundle size",
          "Unparameterized DDL helpers expose table-drop and tenant risks",
        ],
      },
      after: {
        title: "Strict Zod AST + Pre-Chunk Failover + Hardened DDL",
        points: [
          "Model emits structured JSON validated by .strict() Zod schemas",
          "Invalid nodes render isolated InvalidNodeFallback without crashing",
          "Groq → Gemini failover locked strictly before first streamed chunk",
          "Parameterized execute_app_ddl enforces column whitelists & RLS",
        ],
      },
    },
    architectureClaim: "Prompts become strict Zod trees, and each app's config becomes Postgres tables",
    architectureText:
      "Copilot normalizes prompts in Upstash Redis, streams through pre-first-chunk Groq/Gemini failover, validates every node against strict Zod schemas, and syncs tables via parameterized Supabase RPCs.",
    architectureNodes: [
      {
        id: "landing",
        title: "Hero & Native Shader",
        subtitle: "Zero-Dep WebGL2 FBM",
        tech: "Next.js 16 & WebGL",
        role: "Renders domain-warped mesh & live config demo.",
        screenshotUrl: "/projects/appforge/appforge-hero-redesign.webp",
        screenshotCaption:
          "Redesigned AppForge landing hero with NativeMeshShader and live config-to-UI reactive preview.",
        codeSnippet: {
          filename: "components/home/NativeMeshShader.tsx",
          language: "typescript",
          code: `// Full-screen triangle covering NDC [-1, 1] in 1 draw call
const TRIANGLE_VERTICES = new Float32Array([
  -1, -1,
   3, -1,
  -1,  3,
]);
// Domain-warped 5-octave FBM fragment shader with theme palette uniforms
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=uv; p.x*=r.x/r.y;
  vec2 q=vec2(fb(p*1.4+t*.06),fb(p*1.4+vec2(5.2,1.3)-t*.05));
  float k=fb(p*1.1+q*1.9+t*.04);
  vec3 col=mix(c0,c1,smoothstep(.25,.65,k));
  gl_FragColor=vec4(col,1.);
}`,
          explanation:
            "Replaced @paper-design/shaders-react with a custom single-draw-call GLSL shader using KHR_parallel_shader_compile.",
        },
      },
      {
        id: "copilot",
        title: "Failover Streamer",
        subtitle: "Groq → Gemini Pipeline",
        tech: "AI SDK & Upstash Redis",
        role: "Normalizes cache & locks failover after chunk #1.",
        screenshotUrl: "/projects/appforge/appforge-prompt-input.webp",
        screenshotCaption:
          "Ask Copilot floating pill morphing into the prompt composer over the Incident Command Center editor.",
        codeSnippet: {
          filename: "lib/copilot-pipeline.ts",
          language: "typescript",
          code: `// Failover is permitted ONLY before the first chunk is sent.
const firstResult = await iterator.next();
if (firstResult.done) {
  throw new Error(\`Provider '\${currentProvider.name}' produced an empty token stream.\`);
}
controller.enqueue(encoder.encode(firstResult.value));
streamTextAccumulator += firstResult.value;
hasSentChunks = true; // Failover window is now CLOSED`,
          explanation:
            "Prevents hybrid malformed JSON by refusing cross-model failover once token streaming begins.",
        },
      },
      {
        id: "validator",
        title: "Strict Zod Validator",
        subtitle: "Per-Component .strict()",
        tech: "Zod v4 & Error Isolation",
        role: "Rejects unknown props & isolates broken nodes.",
        screenshotUrl: "/projects/appforge/appforge-renderer-states.webp",
        screenshotCaption:
          "Verified component renderer states (loading, loaded, empty, scoped error) from /dev/renderers.",
        codeSnippet: {
          filename: "lib/validation.ts",
          language: "typescript",
          code: `export const StatisticSchema = z.object({
  type: z.literal("Statistic"),
  label: z.string().optional(),
  value: z.union([z.string(), z.number()]).optional().default("0"),
  valueSuffix: z.string().optional(),
  trend: StatisticTrendSchema.optional(),
  variant: z.enum(["default", "panel", "gradient"]).optional(),
}).strict();`,
          explanation:
            "Strict schemas reject hallucinated attributes while InvalidNodeFallback keeps the rest of the canvas alive.",
        },
      },
      {
        id: "schema",
        title: "Hardened DDL Sync",
        subtitle: "Parameterized RPC",
        tech: "Supabase Postgres & RLS",
        role: "Creates each app's tables without DROP.",
        screenshotUrl: "/projects/appforge/appforge-apps-dashboard.webp",
        screenshotCaption:
          "Canonical /apps workspace, backed by Postgres tables that only the server can reach.",
        codeSnippet: {
          filename: "actions/schema.ts",
          language: "typescript",
          code: `const COLUMN_TYPE_WHITELIST: Record<string, string> = {
  string: "TEXT", text: "TEXT",
  number: "NUMERIC", numeric: "NUMERIC",
  boolean: "BOOLEAN", date: "TIMESTAMPTZ", timestamptz: "TIMESTAMPTZ",
};
const { error: ddlError } = await supabase.rpc('execute_app_ddl', {
  app_id: appId,
  entity_name: validEntityName,
  fields: sanitizedFields,
});`,
          explanation:
            "Enforces 22-char entity identifiers, column collision checks, whitelisted Postgres types, and service_role-only DDL.",
        },
      },
      {
        id: "builder",
        title: "Builder & Morph UI",
        subtitle: "Resizable Split & Motion",
        tech: "Monaco & motion/react",
        role: "Pairs Monaco editor with live container-query preview.",
        screenshotUrl: "/projects/appforge/appforge-editor-view.webp",
        screenshotCaption:
          "Split Monaco config editor with bottom-right Ask Copilot pill, validation log, and Incident Command Center preview.",
        codeSnippet: {
          filename: "app/api/copilot/route.ts",
          language: "typescript",
          code: `// Resolve client IP strictly via x-real-ip; enforce guest quota
const clientIp = resolveClientIp(req);
if (!userId) {
  const guestCheck = await checkGuestCopilotLimit(clientIp);
  if (!guestCheck.success) return NextResponse.json({ code: "AUTH_REQUIRED" }, { status: 429 });
}
const normalizedKey = buildCopilotCacheKey(prompt, currentComponents);`,
          explanation:
            "Normalizes whitespace/punctuation in cache keys and protects LLM quotas with Upstash sliding windows.",
        },
      },
    ],
    decisionsClaim: "Four architectural choices that hardened reliability and speed",
    decisionsText:
      "Every decision removed unnecessary runtime weight or closed a concrete security and evaluation failure mode.",
    decisions: [
      {
        chosenOver: "Removed Upstash Kafka in favor of direct transactional state in Supabase",
        tradeoffSummary:
          "Eliminated an unused external broker. The publish state lives in one Postgres row.",
        optionsConsidered: [
          "Keep Upstash Kafka producer/consumer hooks for publish events",
          "Direct Postgres state in apps + Sentry",
        ],
        problemFaced:
          "Maintaining an external Kafka topic for low-volume publish metadata added dependency surface and failure modes.",
        fullReasoning:
          "Tracking publish state via apps.published_config and apps.updated_at inside Supabase gave honest 'Recently updated' semantics with zero extra infrastructure.",
      },
      {
        chosenOver: "Chose pre-first-chunk failover over mid-stream model fallback",
        tradeoffSummary:
          "Guarantees valid single-model JSON, but mid-stream disconnects trigger a clean client retry.",
        optionsConsidered: [
          "Mid-stream provider switch appending tokens to partial JSON",
          "Pre-first-chunk failover (Groq → Gemini 2.5 Flash)",
        ],
        problemFaced:
          "Switching models mid-stream concatenates incompatible JSON structures, breaking the parser.",
        fullReasoning:
          "Once iterator.next() yields chunk #1, createCopilotStream() commits exclusively to that provider; failures before chunk #1 fail over seamlessly.",
      },
      {
        chosenOver: "Replaced Paper Shaders with custom zero-dependency NativeMeshShader",
        tradeoffSummary:
          "Removed PolyForm Shield license dependency and cut landing main-thread cost to 1.00ms median.",
        optionsConsidered: [
          "Keep @paper-design/shaders-react (0.0.82)",
          "Pre-rendered WebM video loop",
          "Custom WebGL FBM shader with KHR_parallel_shader_compile",
        ],
        problemFaced:
          "A 10-run control benchmark showed shader library hydration/compile overhead and introduced a restrictive third-party license.",
        fullReasoning:
          "Writing a 1-draw-call full-screen triangle shader in WebGL reading CSS theme tokens removed the dependency and kept desktop Lighthouse at 91.",
      },
      {
        chosenOver: "Replaced raw SQL DDL concatenation with structured execute_app_ddl RPC",
        tradeoffSummary:
          "Eliminates SQL injection & DROP TABLE risk, while constraining entities to 22-char identifiers.",
        optionsConsidered: [
          "String blacklist filtering on SQL DDL statements",
          "Structured RPC with format('%I'), column whitelist, and locked tables",
        ],
        problemFaced:
          "Regex blacklists on raw DDL strings are fragile and Postgres truncates identifiers past 63 bytes.",
        fullReasoning:
          "Accepting structured JSON field maps in execute_app_ddl, enforcing a 22-char entity cap, and taking every right from the public roles leaves one way in: my server, which checks the owner on every read and write.",
      },
    ],
    bugsClaim: "Four production bugs fixed during UX polish and hardening",
    bugsText:
      "Real bugs caught by Playwright, Lighthouse, and workspace verification, with links to commits.",
    bugs: [
      {
        title: "Copilot floating panel collapsed to 28px inside Monaco container",
        symptom: "Opening Copilot collapsed the dialog into an invisible 28px box clipped by overflow.",
        cause: "Panel used calc(100% - 32px) inside a 0-width containing block with overflow: hidden.",
        fix: "Moved CopilotFloatingPill to workspace root and sized with min(480px, calc(100vw - 32px)).",
        commitHash: "7043f88",
        commitUrl: "https://github.com/vpn-cli/appforge/commit/7043f88",
      },
      {
        title: "Motion bundle inflated landing page JS overhead",
        symptom: "Landing route shipped full Motion runtime solely for nav pill transitions.",
        cause: "Shared Navbar imported Motion primitives directly on the public landing page.",
        fix: "Replaced landing nav indicator with pure CSS sliding indicator and consolidated on motion/react.",
        commitHash: "36e5b12",
        commitUrl: "https://github.com/vpn-cli/appforge/commit/36e5b12",
      },
      {
        title: "Monaco swallowed pointer events during split-pane resize",
        symptom: "Dragging the builder divider stalled whenever the cursor crossed the Monaco iframe/canvas.",
        cause: "Custom divider lacked pointer capture isolation over Monaco and preview panes.",
        fix: "Migrated to react-resizable-panels with drag-state body cursor lock and transparent overlay.",
        commitHash: "b5507ee",
        commitUrl: "https://github.com/vpn-cli/appforge/commit/b5507ee",
      },
      {
        title: "Third-party Paper Shaders added compile overhead and license coupling",
        symptom: "Landing hero carried external shader bundle and PolyForm Shield notice.",
        cause: "Third-party React wrapper bundled extra shader plumbing on mount.",
        fix: "Implemented zero-dep NativeMeshShader with async parallel shader compilation (1.00ms median).",
        commitHash: "1bcf981",
        commitUrl: "https://github.com/vpn-cli/appforge/commit/1bcf981",
      },
    ],
    nextStepsClaim: "What I would build next and live demo",
    nextStepsText:
      "Introduce a strict Tailwind utility className sanitizer for public /apps/[appId] routes and re-run the 100-prompt eval suite under v1.4.0 .strict() schemas.",
    learningStatement:
      "Deterministic AST boundaries, measurable eval harnesses, and strict tenant SQL isolation matter far more than unconstrained prompt magic.",
    tryItSteps: [
      "Open the live demo at appforge-studios.vercel.app.",
      "Inspect the reactive config-to-UI demo on the hero or launch the builder sandbox.",
      "Submit a dashboard or CRUD prompt and inspect the validated JSON AST mounted live with zero eval().",
    ],
    image: "/projects/appforge.jpg",
    videoUrl: "/videos/appforge/brag.mp4",
    videoPoster: "/videos/appforge/brag.jpg",
    githubUrl: "https://github.com/vpn-cli/appforge",
    liveUrl: "https://appforge-studios.vercel.app",
  },
  {
    slug: "sockets",
    title: "Sportz",
    hookPitch:
      "I scaled a WebSocket sports engine across multiple Node.js instances with Redis 7 Pub/Sub, recovery from a Redis pause without repeated messages in the test, and stampede-coalesced gap replay.",
    tagline:
      "A horizontally scaled WebSocket sports broadcasting engine verified across 625,000 deliveries with Redis 7 Pub/Sub and stampede-coalesced replay.",
    category: "Distributed Systems & Real-Time",
    year: "2025",
    role: "Backend & Systems Engineer",
    timeline: "Mar 2025 to Apr 2025",
    stack: [
      "Node.js",
      "Express 5",
      "ws",
      "Redis 7 (Pub/Sub & Hashes)",
      "PostgreSQL (Neon)",
      "Drizzle ORM",
      "Arcjet",
      "React 19",
      "Vite 6",
    ],
    heroClip: {
      mp4: "/projects/sockets/sportz-live-score-update.mp4",
      webm: "/projects/sockets/sportz-live-score-update.webm",
      poster: "/projects/sockets/sportz-live-score-update-poster.webp",
      caption:
        "Sportz v2.0 live commentary, Win Probability, Redis HINCRBY fan reactions, and Gemini 3.8 Flash AI Analyst.",
    },
    problemVisualCaption:
      "Isolated single-node polling/sockets versus horizontally scaled Redis Pub/Sub with gap replay.",
    links: {
      demo: "https://sportz-rho.vercel.app",
      repo: "https://github.com/vpn-cli/sportz",
      readme: "https://github.com/vpn-cli/sportz#readme",
      coldStartNote: "First load can take ~30s (Render free tier idle sleep).",
    },
    metrics: [
      {
        value: "0 / 625k",
        label: "Undelivered messages",
        howMeasured:
          "README.md 5-run benchmark: 2 instances × 5,000 WebSocket clients × 25 rounds × 5 runs = 625,000 expected deliveries; 0 missed within 2.0s window. Reaction messages, everything on one laptop.",
      },
      {
        value: "98.649%",
        label: "Deliveries ≤ 400ms SLA",
        howMeasured:
          "README.md: 616,554 of 625,000 deliveries arrived within 400ms across 5 runs (Runs 4 & 5: 100.0%). Reaction messages, everything on one laptop.",
      },
      {
        value: "1 / 1,000",
        label: "Gap replay DB coalescing",
        howMeasured:
          "sportz-websockets-main/src/ws/server.js: inFlightReplayQueries deduplicates concurrent (matchId, lastSeq) requests so 1,000 clients trigger 1 Postgres query (in CI, one server; the test accepts 2).",
      },
    ],
    situation: {
      heading: "Single-instance WebSockets cannot scale horizontally or survive broker hiccups cleanly",
      summary:
        "While replacing HTTP polling with native WebSockets solved single-node latency, keeping room state solely in one Node.js Map meant adding a second backend instance split spectators across isolated hubs. Moreover, Redis pauses, dropped mobile connections, and synchronized reconnects could trigger duplicate broadcasts, lost reaction deltas, or database stampedes.",
      constraints: [
        "Two backend instances must fan out match commentary, score updates, and reactions to 5,000+ sockets consistently",
        "If Redis disconnects or pauses (`docker pause`), local sockets must keep receiving updates without duplicates on unpause",
        "1,000 clients detecting a sequence gap simultaneously cannot fire 1,000 identical PostgreSQL replay queries",
        "Third-party Arcjet security blips must never take down live match streaming in production",
      ],
    },
    task: {
      heading: "Architect multi-instance Redis fanout, stampede-safe recovery, and 5k-socket benchmarks",
      summary:
        "Connect backend nodes over Redis 7 Pub/Sub and atomic reaction hashes, engineer sequence-based deduplication and coalesced Postgres gap replay, harden Arcjet fail-open telemetry, and verify delivery at 5,000 concurrent connections.",
      objectives: [
        {
          title: "Horizontal Redis 7 Backplane",
          target: "2 instances × 2,500 clients",
          detail:
            "Await Redis channel subscription before acking subscribed, fan out via sportz:match:id & sportz:global, and sync reactions with atomic HINCRBY.",
        },
        {
          title: "Deduped Local Fallback & Gap Replay",
          target: "500-seq FIFO ring + 1-query coalescing",
          detail:
            "Fall back to local broadcast during Redis outages, dedupe returning Redis frames via recentlyBroadcastSeq, and coalesce concurrent gap-replay DB queries.",
        },
        {
          title: "Fail-Open Perimeter & Live Ingestion",
          target: "TRUST_PROXY + arcjetErrors metric",
          detail:
            "Resolve client IPs from rightmost X-Forwarded-For hop, refuse BENCHMARK_BYPASS_ARCJET in production, and surface Arcjet error counts on GET /health.",
        },
      ],
    },
    figures: [
      {
        id: "sportz-5run-sla",
        kind: "bar-comparison",
        figureNumber: "Figure 1",
        title: "5-Run Horizontal Scale Benchmark (2 Instances × 5,000 Clients = 625,000 Deliveries)",
        caption:
          "On-time deliveries within the ≤400ms SLA across 5 consecutive benchmark runs (125,000 deliveries/run across 5 match rooms). Zero messages (>2000ms) were lost in any run.",
        source: "vpn-cli/sportz README.md · measure-undelivered-distribution.js",
        unit: "%",
        seriesLabels: ["On-Time (≤400ms SLA)", "Undelivered (>2000ms): 0.000%"],
        groups: [
          {
            label: "Per-Run SLA Compliance (125,000 msgs/run)",
            bars: [
              {
                label: "Run 1 (124,546 / 125k)",
                value: 99.637,
                displayValue: "99.637%",
                note: "454 in 400–500ms · 0 undelivered",
                highlight: true,
              },
              {
                label: "Run 2 (122,579 / 125k)",
                value: 98.063,
                displayValue: "98.063%",
                note: "2,421 in 400–600ms · 0 undelivered",
              },
              {
                label: "Run 3 (119,429 / 125k)",
                value: 95.543,
                displayValue: "95.543%",
                note: "5,571 in 400–800ms (max 639ms) · 0 undelivered",
              },
              {
                label: "Run 4 (125,000 / 125k)",
                value: 100,
                displayValue: "100.000%",
                note: "0 missed SLA · 0 undelivered",
                highlight: true,
              },
              {
                label: "Run 5 (125,000 / 125k)",
                value: 100,
                displayValue: "100.000%",
                note: "0 missed SLA · 0 undelivered",
                highlight: true,
              },
            ],
          },
        ],
      },
      {
        id: "sportz-cluster-flow",
        kind: "flow-diagram",
        figureNumber: "Figure 2",
        title: "Multi-Instance Redis Pub/Sub, Pause Dedupe & Gap-Replay Coalescing",
        caption:
          "How two Sportz backend nodes coordinate broadcasts, survive docker pause without duplicate frames, and coalesce concurrent client gap replays.",
        source: "sportz-websockets-main/src/ws/server.js",
        lanes: [
          {
            stage: "1. Perimeter",
            component: "Arcjet HTTP Upgrade",
            mechanism: "TRUST_PROXY rightmost IP + slidingWindow(30/10s)",
            guarantee: "Fails open on Arcjet ERROR + logs /health arcjetErrors",
          },
          {
            stage: "2. Backplane",
            component: "Redis 7 Pub/Sub + HINCRBY",
            mechanism: "sportz:match:id + sportz:global + awaited subscribe ack",
            guarantee: "2,500 sockets per instance stay synchronized",
            highlight: true,
          },
          {
            stage: "3. Pause Shield",
            component: "recentlyBroadcastSeq (500 FIFO)",
            mechanism: "Degrades to local broadcast; skips returning Redis seqs",
            guarantee: "No duplicate in the pause test (one event, two servers)",
            highlight: true,
          },
          {
            stage: "4. Gap Recovery",
            component: "inFlightReplayQueries Map",
            mechanism: "Coalesces concurrent (matchId, lastSeq) queries; >200 → snapshot",
            guarantee: "1,000 reconnecting clients = 1 Postgres query (in CI, one server; the test accepts 2)",
          },
        ],
        branchNote: {
          trigger: "Finished match private replay requested",
          fallback: "Streams 1x/10x directly to requesting socket with 3s cooldown",
          outcome: "Bounded by MAX_CONCURRENT_CLIENT_REPLAYS=5 per instance",
        },
      },
      {
        id: "sportz-latency-split",
        kind: "latency-anatomy",
        figureNumber: "Figure 3",
        title: "625,000-Delivery Latency Buckets",
        caption:
          "Distribution of all 625,000 deliveries across the 2.0-second window on a single Ryzen 7 6800H host running 2 server instances, Redis 7, and 5,000 sockets.",
        source: "vpn-cli/sportz README.md",
        totalLabel: "Aggregate ≤400ms SLA (616,554 / 625,000)",
        totalValue: "98.649%",
        segments: [
          {
            label: "≤ 400ms On-Time SLA",
            valueDisplay: "616,554 msgs",
            sharePct: 98.65,
            detail: "Delivered cleanly within 400ms target across all 5 runs",
            tone: "accent",
          },
          {
            label: "400–600ms Tail Bucket",
            valueDisplay: "7,705 msgs",
            sharePct: 1.23,
            detail: "4,932 (400–500ms) + 2,773 (500–600ms), symmetric across I1/I2",
            tone: "secondary",
          },
          {
            label: "600–800ms Tail Bucket (Max 639ms)",
            valueDisplay: "741 msgs",
            sharePct: 0.12,
            detail: "0 msgs in 800–2000ms and 0 undelivered (>2000ms)",
            tone: "muted",
          },
        ],
        callouts: [
          {
            label: "Strings per Message",
            value: "1, not 2,000",
            detail: "One text for a whole room. In my 2,000-socket test it was not faster.",
          },
          {
            label: "Instance Tail Split",
            value: "49% / 51%",
            detail: "4,141 (I1) vs 4,305 (I2) late deliveries — single-process client bottleneck.",
          },
          {
            label: "Reaction Sync Safety",
            value: "Atomic HINCRBY",
            detail: "Local deltas deleted only after HINCRBY succeeds; broadcasts snapshot.",
          },
        ],
      },
    ],
    result: {
      heading: "All 625,000 test deliveries arrived, across two servers",
      summary:
        "Sportz evolved from a single-process WebSocket server into a multi-instance Redis-backed cluster tested with 5,000 clients, a pause of Redis, and 1,000 replay requests at once.",
      outcomes: [
        {
          metric: "Horizontal Delivery Reliability",
          before: "Single Node.js Map isolated to 1 instance",
          after: "0 / 625,000 dropped across 2 instances × 5,000 clients (98.649% ≤400ms)",
          source: "5-run benchmark (README.md)",
        },
        {
          metric: "Gap-Replay DB Load",
          before: "N reconnecting clients = N Postgres queries",
          after: "1,000 concurrent gap requests coalesced into 1 Postgres query (in CI, one server; the test accepts 2)",
          source: "inFlightReplayQueries (server.js)",
        },
        {
          metric: "Outage & Security Posture",
          before: "Redis drop or Arcjet error risked blind spots",
          after: "500-seq FIFO dedupe + Arcjet errors let traffic through",
          source: "vitest & outage suite",
        },
      ],
    },
    problemClaim: "Single-node WebSockets split rooms and risk stampedes on reconnect",
    problemText:
      "Keeping room subscribers in a single process blocks horizontal scaling. Under cluster pauses or synchronized client reconnects, naive brokers drop frames, duplicate broadcasts, or hammer Postgres with thousands of identical replay queries.",
    problemComparison: {
      before: {
        title: "Single-Instance Sockets & Naive Reconnects",
        points: [
          "In-memory Map<matchId, Set> isolates rooms to one server process",
          "Replaying missed commentary fires one DB query per reconnecting client",
          "Docker pause/unpause can replay stale TCP-buffered Redis frames",
          "Arcjet upstream API blips can disrupt WebSocket upgrades",
        ],
      },
      after: {
        title: "Redis 7 Cluster, 500-Seq Dedupe & Coalesced Replay",
        points: [
          "Redis 7 Pub/Sub syncs match rooms & atomic HINCRBY reactions across nodes",
          "500-seq FIFO ring buffer discards duplicate frames after local fallback",
          "inFlightReplayQueries coalesces 1,000 concurrent gap replays into 1 query",
          "Arcjet fails open with TRUST_PROXY IP parsing and /health arcjetErrors",
        ],
      },
    },
    architectureClaim: "Two Node instances fan out over Redis 7 with coalesced Postgres replay",
    architectureText:
      "Match mutations commit to Neon PostgreSQL and publish to Redis 7 channels. Both WebSocket instances stream pre-serialized frames to 5,000 subscribed sockets while coalescing any client gap replays.",
    architectureNodes: [
      {
        id: "ingestion",
        title: "Live & Webhook Ingest",
        subtitle: "football-data.org + REST",
        tech: "Express 5 & Zod",
        role: "Filters unchanged score polls & ingests match events.",
        screenshotUrl: "/projects/sockets/sportz-match-list.webp",
        screenshotCaption:
          "Sportz v2.0 fixture feed filtering live Football, Cricket, and Basketball matches.",
        codeSnippet: {
          filename: "sportz-websockets-main/src/routes/matches.js",
          language: "javascript",
          code: `matchRouter.patch('/:id/score', async (req, res) => {
  const paramsParsed = matchIdParamSchema.safeParse(req.params);
  const bodyParsed = updateScoreSchema.safeParse(req.body);
  // ... 400 for a bad id or body, 404 for an unknown match
  if (existing.status !== MATCH_STATUS.LIVE) {
    return res.status(409).json({ error: 'Match is not live' });
  }
  const [updated] = await db.update(matches)
    .set({ homeScore: bodyParsed.data.homeScore, awayScore: bodyParsed.data.awayScore })
    .where(eq(matches.id, matchId)).returning();
  // ... then broadcastScoreUpdate() tells every watcher
  res.json({ data: updated });
});`,
          explanation:
            "Validates incoming score updates and triggers global cluster fanout; automated ingestor deduplicates unchanged scores.",
        },
      },
      {
        id: "arcjet",
        title: "Arcjet Fail-Open Edge",
        subtitle: "TRUST_PROXY & /health",
        tech: "Arcjet @arcjet/node",
        role: "Inspects rightmost XFF IP; fails open on API errors.",
        codeSnippet: {
          filename: "sportz-websockets-main/src/arcjet.js",
          language: "javascript",
          code: `export function buildProtectOptions(clientIp, logger = console) {
  const normalized = normalizeIp(clientIp);
  if (normalized && net.isIP(normalized) !== 0) {
    return { ipSrc: normalized };
  }
  return {};
}
// Production refuses BENCHMARK_BYPASS_ARCJET; ERROR decisions increment arcjetErrors on /health`,
          explanation:
            "Resolves real client IPs behind reverse proxies, blocks prod bypass flags, and tracks Arcjet errors without dropping live streams.",
        },
      },
      {
        id: "redis",
        title: "Redis 7 Backplane",
        subtitle: "Pub/Sub & HINCRBY",
        tech: "Redis 7 & ioredis",
        role: "Syncs multi-instance channels & atomic reaction counts.",
        screenshotUrl: "/projects/sockets/sportz-connection-badge.webp",
        screenshotCaption:
          "Sportz v2.0 telemetry bar with Auto-Sim Demo, Event Simulator, Gemini AI Analyst, and LIVE CONNECTED state.",
        codeSnippet: {
          filename: "sportz-websockets-main/src/ws/server.js",
          language: "javascript",
          code: `// Delete local reaction delta ONLY after its own HINCRBY succeeds
await activePub.hincrby(key, emoji, count);
deltas[emoji] -= count;
if (deltas[emoji] <= 0) delete deltas[emoji];`,
          explanation:
            "Prevents reaction loss during Redis disconnects by holding per-match deltas until Redis confirms HINCRBY.",
        },
      },
      {
        id: "gateway",
        title: "ws Cluster & Dedupe",
        subtitle: "500-Seq Ring & Coalescing",
        tech: "ws & Drizzle ORM",
        role: "Dedupes pause frames & coalesces gap-replay queries.",
        screenshotUrl: "/projects/sockets/sportz-ai-analyst.webp",
        screenshotCaption:
          "Gemini 3.8 Flash AI Match Analyst surfacing tactical breakdown and momentum shift.",
        codeSnippet: {
          filename: "sportz-websockets-main/src/ws/server.js",
          language: "javascript",
          code: `// 1,000 concurrent clients requesting the same (matchId, lastSeq) join 1 Promise
let queryPromise = inFlightReplayQueries.get(replayKey);
if (!queryPromise) {
  queryPromise = (async () => {
    gapReplayDbQueryCount++;
    return await db.select().from(commentary)
      .where(and(eq(commentary.matchId, matchId), gt(commentary.sequence, lastSeq)))
      .orderBy(asc(commentary.sequence)).limit(201);
  })().finally(() => inFlightReplayQueries.delete(replayKey));
  inFlightReplayQueries.set(replayKey, queryPromise);
}`,
          explanation:
            "Coalesces concurrent gap-replay requests by (matchId, lastSeq) and switches to a 50-item snapshot when gaps exceed 200 events.",
        },
      },
      {
        id: "client",
        title: "React 19 Live Client",
        subtitle: "Gap Detection & Replay",
        tech: "React 19 & Vite 6",
        role: "Detects seq gaps over open socket & streams 1x/10x replays.",
        screenshotUrl: "/projects/sockets/sportz-live-match.webp",
        screenshotCaption:
          "Live scoreboard, commentary highlights, and simulator controls hydrated by push frames.",
        codeSnippet: {
          filename: "sportz-websockets-main/src/ws/server.js",
          language: "javascript",
          code: `// Per-client finished-match replay capped by concurrency & 3s socket cooldown
if (activeClientReplaysCount >= maxConcurrentClientReplays) {
  sendJson(socket, { type: 'error', code: 'replay_concurrency_limit' });
  return;
}`,
          explanation:
            "Streams finished matches privately from Postgres at 1x or 10x speed without mutating global server state.",
        },
      },
    ],
    decisionsClaim: "Four distributed-systems choices that survived 5,000-client load",
    decisionsText:
      "Each choice balanced cluster consistency, database protection, and predictable memory usage under contention.",
    decisions: [
      {
        chosenOver: "Chose Redis 7 Pub/Sub + 500-seq FIFO ring buffer over single-node isolation",
        tradeoffSummary:
          "Scales across multiple Node instances and drops late repeats, for the last 500 events of a match.",
        optionsConsidered: [
          "Single-instance in-memory Map only",
          "Redis Pub/Sub with unguarded local fallback",
          "Redis 7 Pub/Sub + disabled offline queue + 500-seq FIFO deduplication",
        ],
        problemFaced:
          "During docker pause, ioredis writes PUBLISH into the OS TCP socket buffer; on unpause those delayed frames arrive back at the node that already broadcast locally.",
        fullReasoning:
          "Maintaining a bounded 500-sequence Set per match room lets each instance serve local sockets immediately during outages and drop duplicate Redis echoes upon recovery.",
      },
      {
        chosenOver: "Chose in-flight Promise coalescing over unguarded per-socket gap queries",
        tradeoffSummary:
          "Reduces 1,000 concurrent gap-replay DB queries to 1, with 1s short-lived cache cleanup.",
        optionsConsidered: [
          "Query Postgres independently for every reconnecting socket",
          "Force full WebSocket disconnect/reconnect on missed sequence",
          "Non-reconnecting gap replay coalesced by (matchId, lastSeq)",
        ],
        problemFaced:
          "A brief network hiccup across 1,000 spectators watching one match would trigger 1,000 simultaneous Postgres queries.",
        fullReasoning:
          "Sharing an in-flight Promise keyed by `${matchId}:${lastSeq}` plus a 1-second recentReplayCache eliminates thundering-herd DB load.",
      },
      {
        chosenOver: "Chose Arcjet fail-open on ERROR decisions over hard 503 blocking",
        tradeoffSummary:
          "Keeps live broadcasts online during third-party API blips, relying on /health arcjetErrors alerts.",
        optionsConsidered: [
          "Block all upgrades with 503 if Arcjet Decide API errors",
          "Fail open with redacted console.error logging and /health arcjetErrors counter",
        ],
        problemFaced:
          "An upstream Arcjet outage or missing User-Agent header should not take down live match delivery for legitimate spectators.",
        fullReasoning:
          "Logging non-ALLOW/ERROR decisions loudly while incrementing arcjetErrors on GET /health lets traffic through when Arcjet answers with an error. If the call itself fails in production, the request gets a 503.",
      },
      {
        chosenOver: "Chose pre-serialized broadcast buffers over per-client JSON.stringify",
        tradeoffSummary:
          "One text for a whole room, not one for each watcher. The price: every watcher gets the same envelope.",
        optionsConsidered: [
          "Serialize JSON individually inside the ws.clients loop",
          "Serialize once per broadcast and stream identical string buffer",
        ],
        problemFaced:
          "Making the same text once for each watcher is wasted work.",
        fullReasoning:
          "One text before the loop, not 2,000 for a round. In my measurement the delivery time stayed the same, so I keep it because it is simpler, not because it is faster.",
      },
    ],
    bugsClaim: "Four concurrency and security bugs caught in testing",
    bugsText:
      "Real bugs uncovered during Redis pause tests, reverse-proxy IP inspection, and CI pipeline runs.",
    bugs: [
      {
        title: "Subscribed ack fired before Redis channel subscription completed",
        symptom: "Fast clients missed the first commentary event emitted right after subscribing.",
        cause: "Server sent { type: 'subscribed' } synchronously while activeSub.subscribe() was still in flight.",
        fix: "Awaited activeSub.subscribe() (with a 200ms race guard) before sending subscribed ack.",
        commitHash: "494fd0c",
        commitUrl: "https://github.com/vpn-cli/sportz/commit/494fd0c",
      },
      {
        title: "Docker unpause delivered duplicate events across 2 instances",
        symptom: "Clients received events twice after Redis recovered from container pause.",
        cause: "Degraded local fallback sent events locally, then OS-buffered Redis PUBLISH frames echoed back.",
        fix: "Disabled offline queue and added 500-seq FIFO recentlyBroadcastSeq deduplication.",
        commitHash: "7c698d9",
        commitUrl: "https://github.com/vpn-cli/sportz/commit/7c698d9",
      },
      {
        title: "Arcjet lacked resolved client IP behind reverse proxy",
        symptom: "Rate limits bucketed proxy hops instead of client IPs and silent errors hid denials.",
        cause: "TRUST_PROXY X-Forwarded-For IP wasn't passed via ipSrc to wsArcjet/httpArcjet.",
        fix: "Extracted rightmost trusted IP into buildProtectOptions({ ipSrc }) and added DEBUG_IP logging.",
        commitHash: "511ed6d",
        commitUrl: "https://github.com/vpn-cli/sportz/commit/511ed6d",
      },
      {
        title: "Test/benchmark scripts risked targeting remote Postgres",
        symptom: "Missing local DB overrides could accidentally hit non-local connection strings.",
        cause: "Benchmark and Vitest harnesses lacked an explicit localhost hostname guard.",
        fix: "Added localhost-only DB guard and dedicated CI Postgres 5433 test service.",
        commitHash: "af97a52",
        commitUrl: "https://github.com/vpn-cli/sportz/commit/af97a52",
      },
    ],
    nextStepsClaim: "What I would build next and live verification",
    nextStepsText:
      "Separate the load generator onto a dedicated host outside the server CPU budget to isolate the client-side 639ms tail and validate multi-node network hops.",
    learningStatement:
      "Scaling WebSockets horizontally is less about raw socket throughput and more about bounding failure modes: pause deduplication, stampede coalescing, and fail-open observability.",
    tryItSteps: [
      "Open the live demo at sportz-rho.vercel.app in two browser windows side by side.",
      "Click Simulate Event in Window 1 and broadcast a Goal or Wicket.",
      "Watch Window 2 update score, commentary, and reactions instantaneously without refreshing.",
    ],
    image: "/projects/sockets.jpg",
    videoUrl: "/videos/sockets/brag.mp4",
    videoPoster: "/videos/sockets/brag.jpg",
    githubUrl: "https://github.com/vpn-cli/sportz",
    liveUrl: "https://sportz-rho.vercel.app",
  },
  {
    slug: "stream-mart",
    title: "StreamMart",
    hookPitch:
      "I refactored an event-driven e-commerce backend with SKIP LOCKED outbox relays and idempotent eachBatch consumers, raising completed checkouts 6.6× (48 → 320/s, local) at zero lag.",
    tagline:
      "An event-driven microservices backend using SKIP LOCKED transactional outbox relays, idempotent eachBatch consumers, and DLQ poison-pill isolation.",
    category: "Distributed Systems & Microservices",
    year: "2026",
    role: "Backend Systems Engineer",
    timeline: "Jan 2026 to Nov 2026",
    stack: [
      "Node.js",
      "Express 5",
      "Apache Kafka 3.7 (KRaft)",
      "KafkaJS",
      "PostgreSQL 16",
      "Drizzle ORM",
      "Docker Compose",
      "k6",
      "JWT",
    ],
    heroClip: {
      mp4: "/projects/stream-mart/stream-mart-demo.mp4",
      webm: "/projects/stream-mart/stream-mart-demo.webm",
      poster: "/projects/stream-mart/stream-mart-demo-poster.webp",
      caption:
        "Diagram of the outage drill in scripts/test-outbox-outage.js: Kafka is stopped, 500 checkouts are accepted and held in Postgres, and all 500 become orders once it restarts.",
    },
    problemVisualCaption:
      "Sequential 1-message DB transactions versus SKIP LOCKED relays and single-transaction eachBatch consumers.",
    links: {
      demo: "https://github.com/vpn-cli/streammart#verified-benchmarks-full-drain-results-only",
      repo: "https://github.com/vpn-cli/streammart",
      readme: "https://github.com/vpn-cli/streammart#readme",
    },
    metrics: [
      {
        value: "320/s",
        label: "Completed checkouts (100 VUs, local)",
        howMeasured:
          "README.md, final pipeline (eachBatch in the order, email and analytic services, batched relays): 3-run mean of 319.53/s at 100 VUs with all three services drained to lag 0, up 6.6× from 48.42/s baseline_consumer (the older run counted only the order service).",
      },
      {
        value: "0 msgs",
        label: "Full-pipeline lag @ 30s",
        howMeasured:
          "README.md & PHASE1-BENCHMARKS.md: Order, Email, and Analytic consumer lag @ 30s dropped from 7,420 / 5,050 / 20,480 msgs (from two separate runs before the change) to 0 msgs (0.00s catch-up) at 100 VUs.",
      },
      {
        value: "500 / 500",
        label: "Checkouts kept through a Kafka outage",
        howMeasured:
          "scripts/test-outbox-outage.js on my laptop: 500 checkouts returned HTTP 200 in 2.21s while Kafka was stopped; 500/500 orders fulfilled in 31.1s after restart with 0 duplicates. The same script runs in CI as pass or fail.",
      },
    ],
    situation: {
      heading: "Per-message Postgres transactions capped consumer throughput at 48/s and piled up lag",
      summary:
        "While the original Transactional Outbox avoided dual writes, profiling revealed that sequential `eachMessage` consumers spent 98.2%–99.7% of their time on per-message PostgreSQL round trips—capping 100-VU fulfillment at 48.42 checkouts/s with 7,420 messages of lag (154.33s catch-up). Meanwhile, shared `outbox_events` lacked partial indexes for order/email topics, a single poison message could stall an entire partition, and the API Gateway opened a new TCP socket on every proxied request.",
      constraints: [
        "Baseline `eachMessage` order consumer took 24.22ms/msg under load (91.2% atomic SQL tx + 8.4% idempotency SELECT)",
        "API Gateway without HTTP keep-alive opened 4,405 TCP connections for 4,396 proxied requests (141.57 opens/s)",
        "Published rows for order-successful and email-successful accumulated unbounded (>93k rows) without topic-scoped indexes/pruning",
        "Checkouts must keep succeeding (HTTP 200) even when Kafka is completely down",
      ],
    },
    task: {
      heading: "Eliminate consumer lag, isolate poison pills, and prove resilience in CI",
      summary:
        "Instrument and remove the Postgres transaction bottleneck across all downstream consumers, add SKIP LOCKED batched outbox relays with topic-scoped pruners, implement 1-by-1 poison-pill DLQ fallback, split liveness from relay readiness, and verify every failure mode in GitHub Actions.",
      objectives: [
        {
          title: "Batch Consumer & Relay Pipeline",
          target: "0 lag across all 3 services",
          detail:
            "Convert order, email, and analytic consumers to idempotent eachBatch (1 SQL tx per batch via processed_events) and batch KafkaJS outbox sends with SKIP LOCKED.",
        },
        {
          title: "Poison-Pill & Crash Fault Isolation",
          target: "4 automated CI fault tests",
          detail:
            "Roll back failed batches cleanly, replay 1-by-1 in offset order, route only poison payloads to payment-successful.DLQ after 3 tries, and survive mid-batch SIGKILL.",
        },
        {
          title: "Ingress Keep-Alive & Split Health",
          target: "HTTP 200 during Kafka outage",
          detail:
            "Enable HTTP keep-alive in api-gateway, enforce 32+ char JWT_SECRET startup validation, and separate GET /health (200) from GET /relay-status (503).",
        },
      ],
    },
    figures: [
      {
        id: "streammart-bottleneck-anatomy",
        kind: "latency-anatomy",
        figureNumber: "Figure 1",
        title: "Why Single-Partition eachMessage Plateaued: Per-Message Latency Anatomy",
        caption:
          "High-resolution performance.now() breakdown inside order-service eachMessage (N=500 under load). 99.7% of processing time was PostgreSQL I/O, not Node.js CPU.",
        source: "PHASE1-BENCHMARKS.md · benchmarks/measure-consumer-breakdown.mjs",
        totalLabel: "Total Per-Message Latency (Under Load)",
        totalValue: "24.22 ms",
        segments: [
          {
            label: "Atomic DB Transaction (orders + processed_events + outbox)",
            valueDisplay: "22.10 ms",
            sharePct: 91.2,
            detail: "p50 17.14ms · p95 50.54ms (commit + WAL fsync per message)",
            tone: "accent",
          },
          {
            label: "Idempotency SELECT (processed_events lookup)",
            valueDisplay: "2.04 ms",
            sharePct: 8.4,
            detail: "p50 1.62ms · p95 3.35ms",
            tone: "secondary",
          },
          {
            label: "CPU / JSON Parse / JS Overhead",
            valueDisplay: "0.08 ms",
            sharePct: 0.3,
            detail: "p50 0.08ms · p95 0.12ms (JWT verify separately measured at 21.9 µs)",
            tone: "muted",
          },
        ],
        callouts: [
          {
            label: "Implied 1-Part Ceiling",
            value: "41.3 – 51.8 /s",
            detail: "Matches measured baseline_consumer 100-VU rate of 48.42 completed/s.",
          },
          {
            label: "Master Gateway TCP Probe",
            value: "4,405 opens",
            detail: "4,396 reqs opened 4,405 TCP sockets (1:1) before enabling HTTP keep-alive.",
          },
          {
            label: "Low-Contention Baseline",
            value: "13.42 ms/msg",
            detail: "Even idle, 10.77ms DB tx + 2.40ms SELECT capped 1 partition at ~75–90/s.",
          },
        ],
      },
      {
        id: "streammart-throughput-comparison",
        kind: "bar-comparison",
        figureNumber: "Figure 2",
        title: "Full-Drain Consumer Optimization: Completed Checkouts/s & Lag @ 30s",
        caption:
          "3-run mean across 20, 50, and 100 k6 VUs (1,000 distinct JWTs) drained completely to consumer lag = 0 on Ryzen 7 6800H / Docker WSL2. The first three rows drain the order service alone; the final row drains order, email and analytic together (no 20-VU run).",
        source: "PHASE1-BENCHMARKS.md · summary-experiment-{baseline_consumer,fix_a,fix_b}.json · README.md (final pipeline)",
        unit: "checkouts/s",
        seriesLabels: ["True Completed Checkouts/s (Mean across 3 full-drain runs)"],
        groups: [
          {
            label: "Throughput Comparison by VU Tier",
            tiers: [
              {
                tierLabel: "100 VUs",
                bars: [
                  {
                    label: "baseline_consumer (1 part, eachMessage)",
                    value: 48.42,
                    displayValue: "48.42 /s",
                    note: "7,420 lag @ 30s · 154.33s catch-up · p50 245.14ms",
                  },
                  {
                    label: "fix_a (6 parts, concurrency=6)",
                    value: 87.88,
                    displayValue: "87.88 /s (+1.81×)",
                    note: "7,912 lag @ 30s · 97.92s catch-up · p50 205.64ms",
                  },
                  {
                    label: "fix_b (1 part, eachBatch 1-tx/batch, order service alone)",
                    value: 375.75,
                    displayValue: "375.75 /s (+7.76×)",
                    note: "0 order lag @ 30s · 0.31s catch-up · p50 178.47ms",
                  },
                  {
                    label: "Final (eachBatch in all 3 services, batched relays)",
                    value: 319.53,
                    displayValue: "319.53 /s (+6.6×)",
                    note: "0 lag @ 30s in order, email and analytic · 0.00s catch-up",
                    highlight: true,
                  },
                ],
              },
              {
                tierLabel: "50 VUs",
                bars: [
                  {
                    label: "baseline_consumer (1 part, eachMessage)",
                    value: 56.23,
                    displayValue: "56.23 /s",
                    note: "5,645 lag @ 30s · 96.11s catch-up · p50 135.36ms",
                  },
                  {
                    label: "fix_a (6 parts, concurrency=6)",
                    value: 90.74,
                    displayValue: "90.74 /s (+1.61×)",
                    note: "5,858 lag @ 30s · 63.70s catch-up · p50 111.33ms",
                  },
                  {
                    label: "fix_b (1 part, eachBatch 1-tx/batch, order service alone)",
                    value: 368.92,
                    displayValue: "368.92 /s (+6.56×)",
                    note: "0 order lag @ 30s · 0.27s catch-up · p50 74.00ms",
                  },
                  {
                    label: "Final (eachBatch in all 3 services, batched relays)",
                    value: 264.53,
                    displayValue: "264.53 /s (+4.7×)",
                    note: "0 lag @ 30s in order, email and analytic · 0.00s catch-up",
                    highlight: true,
                  },
                ],
              },
              {
                tierLabel: "20 VUs",
                bars: [
                  {
                    label: "baseline_consumer (1 part, eachMessage)",
                    value: 71.37,
                    displayValue: "71.37 /s",
                    note: "3,984 lag @ 30s · 57.57s catch-up · p50 41.49ms",
                  },
                  {
                    label: "fix_a (6 parts, concurrency=6)",
                    value: 152.24,
                    displayValue: "152.24 /s (+2.13×)",
                    note: "2,142 lag @ 30s · 14.06s catch-up · p50 33.44ms",
                  },
                  {
                    label: "fix_b (1 part, eachBatch 1-tx/batch, order service alone)",
                    value: 251.17,
                    displayValue: "251.17 /s (+3.52×)",
                    note: "0 order lag @ 30s · 0.24s catch-up · p50 21.77ms",
                    highlight: true,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "streammart-batch-dlq-flow",
        kind: "flow-diagram",
        figureNumber: "Figure 3",
        title: "eachBatch Atomic Commit & 1-by-1 Poison-Pill DLQ Fallback",
        caption:
          "Verified in CI by test-poison-batch.js (49 valid + 1 null-userId + follow-up #51) and test-mid-batch-crash.js (SIGKILL before offset commit).",
        source: "order-service/consumer-processor.js · .github/workflows/ci.yml",
        lanes: [
          {
            stage: "1. Bulk Dedupe",
            component: "processed_events IN query",
            mechanism: "Single inArray() lookup + within-batch Set filter",
            guarantee: "Skips redeliveries cleanly after SIGKILL",
          },
          {
            stage: "2. Batch Commit",
            component: "db.transaction() (1 per batch)",
            mechanism: "Bulk INSERT orders + processed_events + outbox_events",
            guarantee: "48 → 320 completed checkouts/s",
            highlight: true,
          },
          {
            stage: "3. Poison Fallback",
            component: "processSingleOrderMessage()",
            mechanism: "If batch tx fails, rolls back & replays 1-by-1 in offset order",
            guarantee: "49/49 valid orders commit without halting",
            highlight: true,
          },
          {
            stage: "4. DLQ Isolation",
            component: "payment-successful.DLQ",
            mechanism: "After 3 tries, sends only poison payload with error headers",
            guarantee: "Follow-up msg #51 processes; Kafka lag = 0",
          },
        ],
        branchNote: {
          trigger: "SIGKILL after DB batch tx commit, before Kafka resolveOffset()",
          fallback: "Partition redelivers 50 messages on container restart",
          outcome: "processed_events PK skips all 50; 0 duplicates, lag = 0",
        },
      },
    ],
    result: {
      heading: "6.6× more completed checkouts, zero consumer lag, and 4/4 CI fault tests passing",
      summary:
        "Batching PostgreSQL writes inside idempotent Kafka consumers eliminated downstream lag across Order, Email, and Analytic services while surviving broker outages, mid-batch crashes, and poison payloads.",
      outcomes: [
        {
          metric: "100-VU Completed Checkouts",
          before: "48.42 /s · 7,420 lag @ 30s · 154.33s catch-up",
          after: "319.53 /s (+6.6×) · 0 lag @ 30s in all 3 services",
          source: "Final full-pipeline benchmark (README.md)",
        },
        {
          metric: "Email & Analytic Lag (100 VUs)",
          before: "5,050 email msgs (44s) + 20,480 analytic msgs (97s)",
          after: "0 msgs / 0.00s catch-up across all 3 downstream services",
          source: "Full-pipeline benchmark",
        },
        {
          metric: "CI Fault-Tolerance Matrix",
          before: "Unverified crash recovery & un-isolated bad payloads",
          after: "4/4 live Docker Compose resilience scripts green in GitHub Actions",
          source: ".github/workflows/ci.yml",
        },
      ],
    },
    problemClaim: "Per-message commits bottlenecked consumers and stalled on poison payloads",
    problemText:
      "Even with a transactional outbox, running one Postgres transaction per Kafka message capped single-partition fulfillment at 48.42 checkouts/s under 100 VUs, piled up >20,000 downstream analytic events, and risked halting partitions on malformed messages.",
    problemComparison: {
      before: {
        title: "Sequential eachMessage & Unindexed Shared Outbox",
        points: [
          "Every Kafka message opened a separate Postgres tx (24.22ms/msg under load)",
          "API Gateway opened 4,405 TCP connections for 4,396 HTTP requests",
          "Order/Email outbox rows lacked partial indexes and retention pruning",
          "Poison payloads or Kafka restarts lacked automated CI resilience proofs",
        ],
      },
      after: {
        title: "SKIP LOCKED Relays, eachBatch & DLQ Isolation",
        points: [
          "Single SQL tx per Kafka batch hits 320/s with 0 lag across 3 services",
          "Gateway HTTP keep-alive & 32+ char JWT_SECRET validation at boot",
          "Topic-scoped partial indexes + pruners keep outbox scans O(unpublished)",
          "1-by-1 fallback routes poison pills to .DLQ; /health stays 200 during outages",
        ],
      },
    },
    architectureClaim: "SKIP LOCKED relays and eachBatch consumers carry each checkout to its order, also after a crash",
    architectureText:
      "API Gateway validates JWTs over keep-alive connections into Payment Service, which commits payments and outbox rows atomically. SKIP LOCKED relays batch-publish to KRaft Kafka, feeding idempotent eachBatch consumers. The order service puts bad messages into a dead-letter topic.",
    architectureNodes: [
      {
        id: "gateway",
        title: "Keep-Alive Gateway",
        subtitle: "Port 8085 · Strict JWT",
        tech: "Express 4 & HTTP Keep-Alive",
        role: "Enforces 32+ char JWT_SECRET & reuses backend TCP sockets.",
        codeSnippet: {
          filename: "api-gateway/config.js",
          language: "javascript",
          code: `const MIN_JWT_SECRET_LENGTH = 32;
const secret = process.env.JWT_SECRET;
if (typeof secret !== "string" || secret.trim().length < MIN_JWT_SECRET_LENGTH) {
  throw new Error(
    \`Missing or invalid JWT_SECRET: must be set and at least \${MIN_JWT_SECRET_LENGTH} characters long\`
  );
}
export const JWT_SECRET = secret;`,
          explanation:
            "Fails fast on startup if JWT_SECRET is missing or short—eliminating insecure hardcoded defaults across gateway and CI.",
        },
      },
      {
        id: "payment",
        title: "Payment & Split Health",
        subtitle: "/health vs /relay-status",
        tech: "PostgreSQL 16 & Drizzle",
        role: "Commits payment + outbox atomically; stays 200 if Kafka drops.",
        codeSnippet: {
          filename: "payment-service/index.js",
          language: "javascript",
          code: `// GET /health -> 200 OK (process liveness so checkouts keep succeeding to Postgres)
// GET /relay-status -> 503 when Kafka relay is down + outbox pruner telemetry
await db.transaction(async (tx) => {
  await tx.insert(payments).values({ userId, amount: String(amount), status: "completed" });
  await tx.insert(outboxEvents).values({
    id: eventId, topic: "payment-successful",
    payload: { eventId, correlationId: eventId, causationId: eventId, userId, cart },
    published: false,
  });
});`,
          explanation:
            "Splits container liveness (/health) from broker readiness (/relay-status) so Docker never restarts checkout ingress during Kafka outages.",
        },
      },
      {
        id: "outbox",
        title: "SKIP LOCKED Relay",
        subtitle: "Batched Send & Pruner",
        tech: "FOR UPDATE SKIP LOCKED",
        role: "Claims 50 rows that no other relay holds, batch-sends to Kafka, prunes old rows.",
        codeSnippet: {
          filename: "payment-service/worker.js",
          language: "javascript",
          code: `const rows = await tx.execute(
  sql\`SELECT id, topic, payload, created_at FROM outbox_events
       WHERE published = false AND topic = 'payment-successful'
       ORDER BY created_at ASC LIMIT 50 FOR UPDATE SKIP LOCKED\`
);
if (process.env.RELAY_BATCH_SEND === "true") {
  for (const [topic, messages] of messagesByTopic.entries()) {
    await producer.send({ topic, messages });
  }
}`,
          explanation:
            "Two relays never hold the same row at once. After a crash a row can be sent twice, and the readers drop the second one. Topic-scoped partial indexes and pruners bound table growth.",
        },
      },
      {
        id: "order",
        title: "Order eachBatch + DLQ",
        subtitle: "Idempotent Batch Tx",
        tech: "KafkaJS eachBatch & Drizzle",
        role: "1 SQL tx per batch; 1-by-1 fallback isolates poison pills to DLQ.",
        codeSnippet: {
          filename: "order-service/consumer-processor.js",
          language: "javascript",
          code: `// 1. Bulk idempotency check via inArray(processedEvents.eventId, eventIds)
// 2. Single atomic db.transaction() for orders + processed_events + outbox_events
// 3. On batch failure: clean rollback -> 1-by-1 offset replay -> payment-successful.DLQ
if (batchFailed) {
  for (const message of batch.messages) {
    const res = await processSingleOrderMessage({ message, db, producer, tables });
    resolveOffset(message.offset);
  }
}`,
          explanation:
            "Raises completed checkouts 6.6× (48 → 320/s) on 1 partition and isolates poison messages.",
        },
      },
      {
        id: "downstream",
        title: "Email & Analytic Batch",
        subtitle: "Zero-Lag Downstream",
        tech: "eachBatch & ON CONFLICT",
        role: "Drains 3x cross-topic events with zero leftover lag.",
        codeSnippet: {
          filename: "analytic-service/index.js",
          language: "javascript",
          code: `// Consumes payment-successful, order-successful, and email-successful via eachBatch
// Bulk inserts into processed_events with ON CONFLICT DO NOTHING
// Result at 100 VUs: 0 msgs lag @ 30s (down from 20,480 msgs / 97.15s catch-up)`,
          explanation:
            "Applying eachBatch and batched relays across email-service and analytic-service reduced full-pipeline lag to 0.",
        },
      },
    ],
    decisionsClaim: "Four architectural choices that delivered 6.6× throughput",
    decisionsText:
      "Every optimization was guided by empirical profiling and verified by full-drain k6 benchmarks.",
    decisions: [
      {
        chosenOver: "Chose 1-partition eachBatch (1 tx/batch) over 6-partition concurrent eachMessage",
        tradeoffSummary:
          "375.75/s vs 87.88/s at 100 VUs (order service alone). The price: the fallback for a bad batch makes the code more complex.",
        optionsConsidered: [
          "1-partition sequential eachMessage (48.42/s)",
          "6 partitions + partitionsConsumedConcurrently=6 (87.88/s)",
          "1-partition eachBatch with 1 atomic SQL tx per batch (375.75/s)",
        ],
        problemFaced:
          "Even with 6 concurrent partitions, per-message Postgres commits (22.10ms tx + WAL fsync) created write contention that capped throughput below 100/s.",
        fullReasoning:
          "Collapsing dozens of per-message transactions into one SQL transaction per Kafka batch eliminated Postgres write contention, raising both consumer fulfillment (+7.76× for the order service alone, 6.6× for the whole pipeline) and accepted ingress (+32.9%).",
      },
      {
        chosenOver: "Chose 1-by-1 offset fallback + DLQ over halting partition or dropping failed batches",
        tradeoffSummary:
          "Valid messages in a poisoned batch still commit cleanly; only the bad payload goes to .DLQ.",
        optionsConsidered: [
          "Fail and retry entire batch indefinitely (head-of-line blocking)",
          "Skip entire batch on error (data loss)",
          "Rollback batch → replay 1-by-1 in offset order → DLQ after 3 tries",
        ],
        problemFaced:
          "A single malformed or constraint-violating message inside a 50-message batch rolls back the entire SQL transaction.",
        fullReasoning:
          "Falling back to per-message execution after a batch rollback guarantees 49/49 valid orders commit while isolating only the poison message to payment-successful.DLQ.",
      },
      {
        chosenOver: "Chose shared outbox_events with per-topic partial indexes over separate DBs in Phase 1",
        tradeoffSummary:
          "O(unpublished) index scans and atomic local transactions today; easy to split per service later.",
        optionsConsidered: [
          "Unindexed shared table (grew to >93k rows per topic)",
          "Separate PostgreSQL instances per microservice",
          "Shared outbox_events with 3 topic-scoped partial indexes & scoped pruners",
        ],
        problemFaced:
          "Only payment-successful had a partial index and pruner, causing full table scans for order and email relays.",
        fullReasoning:
          "Adding idx_outbox_events_{payment,order,email}_unpublished partial indexes and strictly topic-scoped DELETE pruners kept atomic local transactions while bounding table growth.",
      },
      {
        chosenOver: "Chose split /health & /relay-status over combined Kafka-coupled healthcheck",
        tradeoffSummary:
          "Checkouts keep returning HTTP 200 during broker outages while ops probes see 503 on /relay-status.",
        optionsConsidered: [
          "Single /health returning 503 whenever Kafka is disconnected",
          "Separate liveness (/health = 200) and relay readiness (/relay-status = 503)",
        ],
        problemFaced:
          "Coupling Docker's restart healthcheck to Kafka caused container restarts and blocked HTTP checkouts during broker downtime.",
        fullReasoning:
          "Decoupling liveness from broker readiness lets payment-service queue 500/500 checkouts into Postgres safely while /relay-status alerts on Kafka disconnect or pruner errors.",
      },
    ],
    bugsClaim: "Four production & benchmark bugs caught and fixed",
    bugsText:
      "Critical bugs uncovered by container effective-config auditing, keep-alive probes, and outage drills.",
    bugs: [
      {
        title: "Five consumer and relay env vars silently defaulted inside Docker",
        symptom: "Benchmarks showed sequential sends even when RELAY_BATCH_SEND=true was set on the host.",
        cause: "docker-compose.yml omitted RELAY_BATCH_SEND, CONSUMER_MODE, and OUTBOX_RETENTION_HOURS; payment pruner also passed raw JS Date to SQL.",
        fix: "Wired all env vars through Compose, fixed pruner SQL, and logged [EFFECTIVE CONFIG] at container boot.",
        commitHash: "5c7f584",
        commitUrl: "https://github.com/vpn-cli/streammart/commit/5c7f584",
      },
      {
        title: "Hardcoded JWT_SECRET fallbacks risked running insecure container defaults",
        symptom: "Gateway booted with fallback secrets when environment variables were unset.",
        cause: "Token signing and verification used inline || fallback strings across files.",
        fix: "Centralized 32+ char JWT_SECRET startup validation in api-gateway/config.js and auto-generated ephemeral CI secrets.",
        commitHash: "d7069ab",
        commitUrl: "https://github.com/vpn-cli/streammart/commit/d7069ab",
      },
      {
        title: "API Gateway opened a new TCP socket for every proxied request",
        symptom: "20-VU probe recorded 4,405 TCP ActiveOpens for 4,396 HTTP requests (141.57 opens/s).",
        cause: "Omitting an HTTP Agent in http-proxy-middleware defaulted to agent: false.",
        fix: "Configured persistent HTTP keep-alive agent, raising ingress at 50 to 100 VUs to 317 to 327 req/s on its own.",
        // 51cc87c only measured the problem; the keep-alive agent went in with 177b1aa.
        commitHash: "177b1aa",
        commitUrl: "https://github.com/vpn-cli/streammart/commit/177b1aa",
      },
      {
        title: "Kafka outage caused healthcheck failures during startup",
        symptom: "payment-service failed health checks if booted while Kafka was offline.",
        cause: "Producer connection failure stalled startup instead of retrying with backoff behind split health endpoints.",
        fix: "Added exponential Kafka connect backoff and separated /health (200) from /relay-status (503).",
        commitHash: "77e9b9c",
        commitUrl: "https://github.com/vpn-cli/streammart/commit/77e9b9c",
      },
    ],
    nextStepsClaim: "What I would build next and test steps",
    nextStepsText:
      "Split `outbox_events` into isolated per-service database schemas for independent horizontal DB scaling and run isolated causal measurements on `RELAY_BUSY_PAUSE_MS`.",
    learningStatement:
      "Empirical profiling before scaling partitions turned a 48/s database commit bottleneck into a 320/s zero-lag pipeline.",
    tryItSteps: [
      "Clone the repository: git clone https://github.com/vpn-cli/streammart.git",
      "Boot the full KRaft Kafka + Postgres 16 + 5-service stack: npm run stack:up",
      "Run the narrated Kafka outage survival demo: npm run demo:outage",
      "Execute the 4 live fault-injection harnesses (poison batch, SIGKILL crash, Kafka outage, order crash).",
    ],
    image: "/projects/stream-mart.png",
    githubUrl: "https://github.com/vpn-cli/streammart",
    liveUrl: "https://github.com/vpn-cli/streammart#verified-benchmarks-full-drain-results-only",
  },
  {
    slug: "woodnote",
    title: "woodnote",
    hookPitch:
      "I turned this site's interface sounds into an npm package: 39 sounds made with the Web Audio API, all in one key, with no audio files and no dependencies.",
    tagline:
      "An npm package of interface sounds made with the Web Audio API: 39 sounds in one key, four kits, and no audio files to load.",
    category: "Open Source & Web Audio",
    year: "2026",
    role: "Author & Maintainer",
    timeline: "Dec 2026",
    stack: [
      "TypeScript",
      "Web Audio API",
      "React",
      "Node.js test runner",
      "Playwright",
      "jsdom",
      "GitHub Actions",
      "npm",
    ],
    heroClip: {
      mp4: "/projects/woodnote/woodnote-demo.mp4",
      webm: "/projects/woodnote/woodnote-demo.webm",
      poster: "/projects/woodnote/woodnote-demo-poster.webp",
      caption:
        "Recorded on the live demo: the bars are struck on each of the four kits, then sounds are played by name and from ordinary controls. This clip is silent; the demo is where to hear them.",
    },
    problemVisualCaption:
      "The same sounds, first as two files inside this site, then as a package any page can install.",
    figuresClaim: "What it adds to a page, how a press becomes a sound, and how a release ships",
    links: {
      demo: "https://vpn-cli.github.io/woodnote/",
      repo: "https://github.com/vpn-cli/woodnote",
      readme: "https://github.com/vpn-cli/woodnote#readme",
    },
    metrics: [
      {
        value: "39",
        label: "Sounds, with no audio files",
        howMeasured:
          "SOUND_NAMES in the published package lists 39 names, and README.md describes each one. Every sound is made in the browser with the Web Audio API as it plays.",
      },
      {
        value: "12.5 kB",
        label: "The main entry, minified and gzipped",
        howMeasured:
          "The README of 1.0.0, measured by npm run size with esbuild: playSound alone adds 8.8 kB to a page, attachSounds with a sound switch 11.4 kB, and everything in the main entry 12.5 kB. The React entry is a file of its own. CI fails if one grows past its budget. package.json lists no dependencies.",
      },
      {
        value: "124",
        label: "Tests passing in CI",
        howMeasured:
          "The GitHub Actions run that released 1.0.0, at commit e93f5cc: npm test reports 124 tests and 124 passed, 75 in Node and 49 in Chrome. The 49 browser tests ran again in Firefox and in WebKit, Safari's engine: 47 passed in each, and 2 that only apply to Chrome were skipped. One test renders every sound in every kit and checks that it makes sound, stays under full scale and has no broken samples.",
      },
    ],
    situation: {
      heading: "The sounds lived inside one site, and nothing else could use them",
      summary:
        "This portfolio's interface sounds started as part of its own source: an engine in one file and, in another, the rules for which press makes which sound. They worked here. To use them anywhere else meant copying the files and rewriting the parts that assumed this site.",
      constraints: [
        "The engine and the press rules were files in the portfolio, so another project could only copy them",
        "Every note was fixed in D major, on one set of instruments",
        "The visitor's sound setting was saved under this site's own storage key",
        "A browser allows sound only after a visitor's first press, and a page the package has never seen can ask for sound at any time",
      ],
    },
    task: {
      heading: "Make it a package that works on a page I have never seen",
      summary:
        "Move the engine and the press rules into a package with no dependencies, let a page get its sounds from the markup it already has, add kits, keys and scales without changing how the defaults sound, and release it through CI so nothing reaches npm without approval.",
      objectives: [
        {
          title: "Sounds from the markup",
          target: "One call: attachSounds()",
          detail:
            "Pick each sound from what a control already tells screen readers (a tab, a switch, something that opens), so most pages need no sound code at all.",
        },
        {
          title: "Small enough to add anywhere",
          target: "12.5 kB, 0 dependencies",
          detail:
            "No audio files and nothing else to install. A bundler leaves out the React parts and the WAV export unless a page uses them.",
        },
        {
          title: "Releases that wait for approval",
          target: "Tested, then staged on npm",
          detail:
            "A GitHub release runs the tests and stages the version on npm through trusted publishing. It goes live only after it is approved on npmjs.com.",
        },
      ],
    },
    figures: [
      {
        id: "woodnote-sizes",
        kind: "bar-comparison",
        figureNumber: "Figure 1",
        title: "What woodnote adds to a page, minified and gzipped",
        caption:
          "Measured with esbuild by npm run size, which fails CI if a bundle grows past its budget. The README said 19 kB until the commit that first measured the sizes corrected it.",
        source: "README.md and scripts/size.mjs at v1.0.0 · commit fa5f86b",
        unit: "kB",
        seriesLabels: ["Size added to a page, in kB"],
        groups: [
          {
            label: "By what a page imports",
            bars: [
              {
                label: "playSound alone",
                value: 8.8,
                displayValue: "8.8 kB",
                note: "Play sounds by name from your own code",
              },
              {
                label: "attachSounds with a sound switch",
                value: 11.4,
                displayValue: "11.4 kB",
                note: "Every press on the page is heard, and visitors can turn sound off",
              },
              {
                label: "Everything",
                value: 12.5,
                displayValue: "12.5 kB",
                note: "No audio files and no dependencies on top of this",
                highlight: true,
              },
              {
                label: "What the README said before",
                value: 19,
                displayValue: "19 kB",
                note: "Replaced by the measured sizes in fa5f86b",
              },
            ],
          },
        ],
      },
      {
        id: "woodnote-press-flow",
        kind: "flow-diagram",
        figureNumber: "Figure 2",
        title: "From a press to a sound",
        caption:
          "One call to attachSounds() sets this up for a whole page. Nothing in the page's markup has to name a sound.",
        source: "src/attach.ts · src/cues.ts · src/tuning.ts · src/synth.ts",
        lanes: [
          {
            stage: "1. Press",
            component: "attachSounds()",
            mechanism: "Listens on the document for presses, changes, arrow keys and slider moves",
            guarantee: "A touch is heard only if it turns out to be a tap, not a scroll",
          },
          {
            stage: "2. Cue",
            component: "cueFor(element)",
            mechanism: "Reads the role, aria-checked, aria-selected, aria-pressed, aria-expanded and data-sound",
            guarantee: "The sound fits the control with no sound code in the page",
            highlight: true,
          },
          {
            stage: "3. Note",
            component: "note(n)",
            mechanism: "The nth note of the chosen pentatonic scale, counted from the key's root near D4",
            guarantee: "Every tuned sound except error stays in one key",
            highlight: true,
          },
          {
            stage: "4. Sound",
            component: "buildEngine()",
            mechanism: "The kit's instruments, a room, and a limiter in front of the speakers",
            guarantee: "A limiter holds a burst of quick presses down",
          },
        ],
        branchNote: {
          trigger: "A sound is asked for before the visitor's first press",
          fallback: "It plays if audio starts within half a second, and is dropped otherwise",
          outcome: "No pile of late sounds on the first press",
        },
      },
      {
        id: "woodnote-release-flow",
        kind: "flow-diagram",
        figureNumber: "Figure 3",
        title: "From a tag to npm",
        caption:
          "The first version was published by hand, because npm can only trust a workflow for a package that already exists. Every release since has been staged this way. The tests in Firefox and WebKit came with 1.0.0.",
        source: ".github/workflows/release.yml · ci.yml · RELEASING.md, at v1.0.0",
        lanes: [
          {
            stage: "1. Tag",
            component: "npm version",
            mechanism: "Commits and tags the new version; a GitHub release is published from the tag",
            guarantee: "The release tag has to match package.json",
          },
          {
            stage: "2. Test",
            component: "ci.yml",
            mechanism: "Every check a push gets: types, size budgets, and the tests in Chrome, Firefox and WebKit",
            guarantee: "A failing check stops the release",
          },
          {
            stage: "3. Stage",
            component: "npm stage publish",
            mechanism: "npm trusted publishing from GitHub Actions, allowed to stage and nothing more",
            guarantee: "No npm token is stored anywhere",
            highlight: true,
          },
          {
            stage: "4. Approve",
            component: "Staged Packages on npmjs.com",
            mechanism: "The staged version is checked and approved with a security key",
            guarantee: "Nothing reaches npm without that approval",
            highlight: true,
          },
        ],
        branchNote: {
          trigger: "The tag and package.json disagree",
          fallback: "The tag check fails, and the npm job never starts",
          outcome: "Nothing is staged",
        },
      },
    ],
    result: {
      heading: "On npm as woodnote, and this site now runs on it",
      summary:
        "The package is published on npm and GitHub Packages, with a live demo. This portfolio deleted its own copy of the engine and imports the package, so the sounds on this site are woodnote.",
      outcomes: [
        {
          metric: "Where the sounds live",
          before: "Files inside this portfolio: the engine, and 77 lines of rules for which press makes which sound",
          after: "An npm package. The commit that moved this site onto it removed 949 lines and added 13",
          source: "Portfolio commit a0fa32f",
        },
        {
          metric: "What they can sound like",
          before: "One key, D major, on one set of instruments",
          after: "4 kits, 12 keys and 3 pentatonic scales, with the defaults sounding as they did",
          source: "README.md · src/tuning.ts",
        },
        {
          metric: "How a version ships",
          before: "The first version, published by hand",
          after: "Tested in CI, staged through trusted publishing, and approved on npmjs.com",
          source: "RELEASING.md · release.yml",
        },
      ],
    },
    problemClaim: "Good sounds, usable on one website only",
    problemText:
      "The sounds were written for this portfolio and lived in its source. Reusing them meant copying files and rewriting whatever assumed this site.",
    problemComparison: {
      before: {
        title: "Sounds inside the portfolio",
        points: [
          "An engine file and a 77-line file of press rules in the site's own source",
          "One key, D major, and one set of instruments",
          "The visitor's setting saved under this site's storage key",
          "No way to get the sounds as audio files",
        ],
      },
      after: {
        title: "woodnote on npm",
        points: [
          "npm i woodnote, with no dependencies and no audio files",
          "attachSounds() picks each sound from roles and ARIA states",
          "4 kits, 12 keys and 3 pentatonic scales",
          "Every sound can be written as a WAV file, in a browser or from the command line",
        ],
      },
    },
    architectureClaim: "A press becomes a cue, a cue becomes notes, and the kit plays them",
    architectureText:
      "attachSounds listens for presses and asks cueFor which sound fits the control. The sound asks for its notes by their place in the scale, and the engine plays them on the kit's instruments, through a room and a limiter.",
    architectureNodes: [
      {
        id: "attach",
        title: "Press listener",
        subtitle: "attachSounds()",
        tech: "DOM events",
        role: "Hears presses, changes, arrow keys and slider moves.",
        screenshotUrl: "/projects/woodnote/woodnote-markup.webp",
        screenshotCaption:
          "Controls on the demo. None of them names a sound unless it wants a particular one.",
        codeSnippet: {
          filename: "src/attach.ts",
          language: "typescript",
          code: `// A finger that lands on a link may be starting a scroll, so a touch is heard on the click it turns
// into, and not at all if it turns into a scroll. Its sound is still chosen as the finger lands, when
// a mouse press's is, before the control has changed.
let touched: { el: Element; cue: Cue } | null = null;

const handlePointer = (event: Event) => {
  const pointer = event as PointerEvent;
  touched = null;
  if (pointer.button !== 0) return;
  const el = controlIn(event, "stop");
  if (pointer.pointerType === "touch") {
    // The sound comes when the finger lifts; audio can start waking now.
    approach();
    const cue = el ? cueOf(el) : null;
    if (el && cue) touched = { el, cue };
    return;
  }
  if (el) press(el, share(el, pointer.clientX));
};`,
          explanation:
            "A mouse press is heard at once, from the side of the screen it happened on. A touch waits until the browser knows it was a tap, and wakes audio that has gone to rest in the meantime.",
        },
      },
      {
        id: "cues",
        title: "Cue rules",
        subtitle: "cueFor(element)",
        tech: "Roles & ARIA states",
        role: "Picks the sound from what the control tells screen readers.",
        codeSnippet: {
          filename: "src/cues.ts",
          language: "typescript",
          code: `const role = el.getAttribute("role");
// On or off, whatever it is drawn as: a switch, a checkbox built from a button, a menu's checkbox item.
if (role === "switch" || role === "checkbox" || role === "menuitemcheckbox") {
  return { name: el.getAttribute("aria-checked") === "true" ? "deselect" : "select", step: 2 };
}

const chosen = el.getAttribute("aria-selected") ?? el.getAttribute("aria-checked");
if (role === "tab" || role === "radio" || role === "option" || role === "menuitemradio" || chosen !== null) {
  return chosen === "true" ? { name: "tap" } : choosing(el);
}`,
          explanation:
            "A switch plays select or deselect. A tab, radio or option plays select on the note of its place in the group, and the one already chosen only taps.",
        },
      },
      {
        id: "tuning",
        title: "One key",
        subtitle: "note(n)",
        tech: "Pentatonic scales",
        role: "Gives every sound its notes from one scale.",
        screenshotUrl: "/projects/woodnote/woodnote-kits.webp",
        screenshotCaption:
          "The demo's bars are the notes behind select. The kit, key and scale chosen here move every sound on the page.",
        codeSnippet: {
          filename: "src/tuning.ts",
          language: "typescript",
          code: `/** Each scale's five notes, in semitones above its root. */
export const SCALES: Record<ScaleName, readonly number[]> = {
  major: [0, 2, 4, 7, 9],
  minor: [0, 3, 5, 7, 10],
  suspended: [0, 2, 5, 7, 10],
};

/** The nth note of the scale counted from the root: 5 is an octave up, -5 an octave down. */
export function note(n: number) {
  const degrees = SCALES[tuning.scale];
  const octave = Math.floor(n / 5);
  const degree = ((n % 5) + 5) % 5;
  return root() * Math.pow(2, octave + degrees[degree] / 12);
}`,
          explanation:
            "Sounds ask for a note by its place in the scale, so changing the key or the scale moves all of them together.",
        },
      },
      {
        id: "engine",
        title: "Kit & engine",
        subtitle: "buildEngine()",
        tech: "Web Audio API",
        role: "Plays the notes on the kit's instruments, through a limiter.",
        screenshotUrl: "/projects/woodnote/woodnote-every-sound.webp",
        screenshotCaption: "All 39 sounds on the demo. Each one is made in the browser as it plays.",
        codeSnippet: {
          filename: "src/synth.ts",
          language: "typescript",
          code: `// A limiter, so a burst of quick presses never gets loud. Its automatic make-up gain is
// taken back by the master level.
const limiter = ctx.createDynamicsCompressor();
limiter.threshold.value = -6;
limiter.knee.value = 6;
limiter.ratio.value = 12;
limiter.attack.value = 0.002;
limiter.release.value = 0.1;`,
          explanation:
            "Four kits (wood, glass, felt and chip) change the instruments without changing the tune, and are balanced to about the same loudness.",
        },
      },
      {
        id: "define",
        title: "Your own sounds",
        subtitle: "defineSound()",
        tech: "The same instruments",
        role: "Lets a page make sounds of its own that stay in key.",
        screenshotUrl: "/projects/woodnote/woodnote-own-sounds.webp",
        screenshotCaption:
          "A sound made on the demo with defineSound, beside the code that makes it.",
        codeSnippet: {
          filename: "README.md",
          language: "javascript",
          code: `import { defineSound, playSound } from "woodnote";

const coin = defineSound("coin", {
  room: 0.2,
  play({ mallet, chime, note }) {
    mallet(note(5));
    chime(note(10), { at: 0.08 });
  },
});

playSound(coin);`,
          explanation:
            "A sound of your own plays on the kit, in the key and scale in use. If it throws, the error is reported and the page carries on.",
        },
      },
    ],
    decisionsClaim: "Four choices that shaped the package",
    decisionsText: "Each one gives something up, and the README says what.",
    decisions: [
      {
        chosenOver: "Chose to make every sound in the browser over shipping recorded audio files",
        tradeoffSummary:
          "Nothing to download and no two presses quite alike, but every sound has to be built from oscillators and noise.",
        optionsConsidered: [
          "Recorded audio files, fetched and played back",
          "Sounds made with the Web Audio API as they play",
        ],
        problemFaced:
          "Recorded files have to be loaded before they can be heard, and a recording sounds exactly the same on every press.",
        fullReasoning:
          "Building each sound from the kit's instruments keeps the whole library at 12.5 kB with no files to load, lets a kit, key or scale change every sound at once, and lets each one drift a little so it is never quite the same twice. Where Web Audio can't run, the same code writes the sounds as WAV files.",
      },
      {
        chosenOver: "Chose one pentatonic scale for every tuned sound over tuning each sound on its own",
        tradeoffSummary:
          "Any two sounds agree, together or one after the other. Only error is allowed to leave the key.",
        optionsConsidered: [
          "Tune each sound separately",
          "One pentatonic scale shared by all of them, D major unless a page picks another",
        ],
        problemFaced:
          "Interface sounds land on top of each other all the time, and notes that don't belong together clash.",
        fullReasoning:
          "Every tuned sound asks for a note by its place in the scale, so they keep agreeing when the key or the scale changes. error plays two falling notes just outside the scale on purpose: it is the one sound meant not to resolve.",
      },
      {
        chosenOver: "Chose to read roles and ARIA states over asking for a sound on every control",
        tradeoffSummary:
          "Most pages need one call and no sound markup, as long as their controls say what they are.",
        optionsConsidered: [
          "A data-sound attribute on every control",
          "Pick the sound from the role and state the control already has, with data-sound to choose a particular one",
        ],
        problemFaced:
          "Naming a sound on every button, tab and switch is markup most pages would never add.",
        fullReasoning:
          "cueFor reads what the control already tells screen readers: a switch plays select or deselect, a tab plays select on the note of its place, something that opens plays expand or collapse. data-sound still names a particular sound, and data-sound=\"none\" silences everything inside an element.",
      },
      {
        chosenOver: "Chose staged npm releases through trusted publishing over publishing with a stored token",
        tradeoffSummary:
          "Every release waits for an approval with a security key, and no npm token is stored anywhere.",
        optionsConsidered: [
          "Publish by hand for every release",
          "Publish from CI with an npm token kept in the repository's secrets",
          "CI stages the version through trusted publishing, and it is approved on npmjs.com",
        ],
        problemFaced:
          "A workflow that can publish on its own would publish whatever it was given, including after being compromised.",
        fullReasoning:
          "Publishing a GitHub release checks that the tag matches package.json and runs every check a push gets, in Chrome, Firefox and WebKit, then stages the version. The trusted publisher may only stage, so nothing reaches npm without an approval. GitHub Packages gets the same version once npm has staged it.",
      },
    ],
    bugsClaim: "Four bugs, and the commits that fixed them",
    bugsText: "Real bugs from the package's history, found on real pages and in real browsers.",
    bugs: [
      {
        title: "The first sound on a page was 5 to 12 dB quieter than the rest",
        symptom:
          "The first press on a page, and the first after a kit change, came out much quieter than every press after it.",
        cause:
          "A new limiter in Chrome starts fully pressed down and lets go over its release time, so it held the first sound down.",
        fix: "For its first 100 ms the limiter is slow to press down and quick to let go, so nothing in that time is held under it.",
        commitHash: "9b8c00e",
        commitUrl: "https://github.com/vpn-cli/woodnote/commit/9b8c00e",
      },
      {
        title: "Sounds asked for before the first press all played at once on it",
        symptom:
          "Every sound a page asked for before the visitor's first press played together on that press, late and 13 dB louder than a press.",
        cause:
          "While a browser holds audio its clock stands still, so everything scheduled in that time lands on the same moment.",
        fix: "A sound plays if audio is running or starts within half a second, and is dropped otherwise. Repeats are timed by the wall clock.",
        commitHash: "8fec82d",
        commitUrl: "https://github.com/vpn-cli/woodnote/commit/8fec82d",
      },
      {
        title: "Scrolling on a touch screen played a tap",
        symptom: "A finger that landed on a link to scroll the page made a sound.",
        cause:
          "A press was heard as the pointer went down, before the browser knew whether the touch was a tap or a scroll.",
        fix: "A touch is heard on the click it turns into, with its sound chosen as the finger lands, and not at all if it turns into a scroll.",
        commitHash: "2743d05",
        commitUrl: "https://github.com/vpn-cli/woodnote/commit/2743d05",
      },
      {
        title: "A checkbox with role=\"switch\" was heard twice",
        symptom:
          "Pressing an <input type=\"checkbox\" role=\"switch\"> played two sounds, and the pair rose when it was turned off.",
        cause:
          "The input matched the list of things that can be pressed, so its press played select and its change played select or deselect.",
        fix: "Inputs that are heard through their change event are skipped at the press.",
        commitHash: "cb8180c",
        commitUrl: "https://github.com/vpn-cli/woodnote/commit/cb8180c",
      },
    ],
    nextStepsClaim: "What I would build next and where to hear it",
    nextStepsText:
      "Listen to every sound in all four kits on the package's listening page, which plays and measures each one. Since 1.0, a sound that has to change noticeably waits for a major version.",
    learningStatement:
      "A sound that plays on every press has to be measured as well as heard. The quiet first press and the pile-up on it were both numbers, 5 to 12 dB and 13 dB, before they were fixes.",
    tryItSteps: [
      "Open the demo at vpn-cli.github.io/woodnote and press anything in the sample card.",
      "Strike the bars, then change the kit, the key or the scale and strike them again.",
      "Add it to a page of your own: npm i woodnote, then call attachSounds().",
    ],
    image: "/projects/woodnote/woodnote-demo-poster.webp",
    githubUrl: "https://github.com/vpn-cli/woodnote",
    liveUrl: "https://vpn-cli.github.io/woodnote/",
  },
];
