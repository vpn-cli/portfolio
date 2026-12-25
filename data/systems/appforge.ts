// The system page of AppForge (/work/appforge/system).
//
// Where the facts come from: github.com/vpn-cli/appforge at commit 6989154 (10 Dec 2026). The code was read,
// nothing was run. The numbers are the repository's own (EVALS.md), and each one says when and on what it was
// measured. The board is in appforge-board.ts.
//
// What this page leaves out on purpose: the size of each limit, and anything about a live database.
// It describes what the code and the SQL files of the repository do at that commit.

import type { Source, SystemPage } from "@/components/system-study/types";
import { APPFORGE_AT, appforgeBoard } from "./appforge-board";

const REPO = "https://github.com/vpn-cli/appforge";

/** A file at the commit, or some of its lines: file("lib/copilot-pipeline.ts", "68-77"). */
const file = (path: string, lines?: string): Source => ({
  path,
  href: `${REPO}/blob/${APPFORGE_AT}/${encodeURI(path)}${lines ? `#L${lines.replace("-", "-L")}` : ""}`,
});

// Every number of the eval run has the same day, the same model and the same caveat.
const RUN = "One eval run on 18 November 2026: Groq openai/gpt-oss-120b, called directly from my laptop, not through my server.";
const BEFORE_STRICT = "Measured before the schemas became strict, so it does not measure today's check.";

export const appforgeSystem: SystemPage = {
  slug: "appforge",
  ready: false,
  title: "AppForge",
  lead: "A model writes the page of an app. So nothing that the model writes is trusted.",
  say: "The model's answer is data, not code. Each part of it is checked before it is drawn. One answer comes from one model only. And only my server may talk to the database. This page shows where each of these rules lives, and what each one costs.",
  description:
    "The system design of AppForge at a high level and at a low level: seven parts, six journeys through them, a second model that may take over only before the first piece, and one Postgres table for each entity.",
  board: appforgeBoard,

  metrics: [
    {
      value: "6",
      label: "kinds of parts that a model may name",
      how: `Read in registry/index.tsx at commit ${APPFORGE_AT}: a fixed list. A part with any other name is not drawn.`,
    },
    {
      value: "48 of 59",
      label: "prompts that got an answer gave a whole valid page",
      how: `81.4 %. ${RUN} ${BEFORE_STRICT}`,
    },
    {
      value: "8 of 67",
      label: "prompts that the first model refused with 429",
      how: "The same run. It stopped at prompt 67 of 100 because of Groq's limits. This is why a second model stands behind the first.",
    },
  ],

  // ━━━ HIGH LEVEL ━━━
  high: {
    holds: "seven parts, six journeys, the choices",
    blocks: [
      {
        kind: "must",
        id: "must",
        star: "S",
        hand: "the brief",
        heading: "What the system must do",
        does: [
          "turn a sentence into a page: the model answers with a list of parts, as JSON",
          "check every part against a strict schema before it is drawn",
          "keep answering when the first model cannot: a second model takes over",
          "let a visitor try it without an account, on a small budget",
          "save an app for its owner, and make one table for each entity of the app",
          "publish an app: a link that anybody can open and read",
        ],
        is: [
          "safe with a model's words: nothing that a model writes is run as code",
          "closed between owners: an app and its tables answer only to their owner",
          "careful with a free model quota: a cache for known words, and limits",
          "honest when a model fails: an error, never an answer glued together from two models",
        ],
        not: [
          "forms and writes inside the built app: its six kinds of parts only show things",
          "tables that the model designs: a template or the person names the entities",
          "more than one page in an app",
        ],
        sources: [
          file("lib/copilot-prompt.ts"),
          file("lib/validation.ts"),
          file("registry/index.tsx"),
          file("lib/copilot-pipeline.ts"),
          file("middleware.ts"),
          file("actions/schema.ts"),
          file("app/apps/[appId]/page.tsx"),
        ],
      },

      { kind: "board", id: "board" },

      {
        kind: "words",
        id: "sentence",
        star: "T",
        starWord: "Trust",
        hand: "the one sentence",
        heading: "The model writes data, never code",
        items: [
          {
            title: "What makes \"never\" true",
            text: "The browser reads the answer as text and gives it to JSON.parse. Nothing in it is run. A part is drawn only if its type is one of six names in a fixed list. Every schema is strict, so a part with a key that its schema does not know is not valid. A broken part becomes a yellow box, and its neighbours stay.",
          },
          {
            title: "What it leaves open",
            text: "The field className is free text, and three kinds of parts put it on their element. That is style, not code: the owner of an app can spoil the look of that app's own page, but cannot run a script in it. A test publishes a part with an onClick and with raw HTML, and checks that neither reaches the page.",
          },
          {
            title: "One cache for everybody",
            text: "The cache is shared between all people, and no person is in its key. The key holds what the model was given: the words, and a short hash of the page that was on the screen. So a stored answer goes only to somebody who sends the same words and the same page. The cache knows the same words, not the same meaning.",
          },
        ],
        sources: [
          file("components/builder/CopilotFloatingPill.tsx", "146-165"),
          file("registry/index.tsx", "12-85"),
          file("lib/validation.ts"),
          file("tests/cross-tenant-hardening.test.ts", "269-333"),
          file("lib/copilot-context.ts", "13-58"),
        ],
      },
      {
        kind: "estimate",
        id: "estimate",
        hand: "a small sum",
        heading: "Why the name of an entity has at most 22 letters",
        honest: "A calculation from the code, not a measurement.",
        given: [
          "A name in Postgres may have 63 characters.",
          "The table of an entity is called app_, then the app's id, then _ and the entity's name.",
          "The app's id is a UUID, written with underscores: 36 characters.",
        ],
        sums: [{ sum: "63 − 4 − 36 − 1", is: "22", what: "letters are left for the entity's name" }],
        so: "So Save refuses a longer name before Postgres is asked, and the function in Postgres checks it again.",
        note: "One limit I cannot calculate is the model's own quota. In my eval run of 18 November 2026 the first model answered 429 to 8 of 67 prompts.",
        sources: [file("actions/schema.ts", "18-22"), file("sql/rpc_ddl.sql", "26-43"), file("EVALS.md", "39-45")],
      },
      {
        kind: "tradeoffs",
        id: "tradeoffs",
        hand: "the trade",
        heading: "What each store may be wrong about",
        rows: [
          {
            data: "The answers of a model",
            store: "Redis, for 7 days",
            gone: "Nobody sees it. A failed read is caught, and the model is asked.",
            choice: "available",
            why: "The cache only saves a model call. Its price: it keeps what the model said, not what passed the check. The check runs again each time a part is drawn, so an old answer cannot break a page.",
          },
          {
            data: "The limits",
            store: "Redis",
            gone: "Without Upstash, each instance of my server counts for itself, and there is no cache.",
            choice: "available",
            why: "The code warns about this in production.",
          },
          {
            data: "The draft of an app",
            store: "Postgres, apps.config",
            gone: "Save answers \"Saving Failed\" with the database's message. Nothing is saved.",
            choice: "consistent",
            why: "Until Save goes through, the editor in the browser is the truth. There is no autosave, so a closed tab loses the work.",
          },
          {
            data: "The published copy",
            store: "Postgres, apps.published_config",
            gone: "The public address shows the 404 page. An error and \"not published\" take the same path.",
            choice: "one source",
            why: "It is a copy taken at Publish. Later saves change only the draft, so readers see the version that the owner chose.",
          },
          {
            data: "The rows of an entity",
            store: "Postgres, one table for each entity",
            gone: "The table on the page shows an error box. An entity that is in the register but has no table gets a 503 that says so.",
            choice: "neither",
            why: "A saved config can name an entity that has no table yet, because Save is several steps. The data door says which case it is.",
          },
        ],
        sources: [
          file("app/api/copilot/route.ts", "96-118"),
          file("lib/rate-limit.ts", "19-26"),
          file("actions/apps.ts", "307-343"),
          file("app/apps/[appId]/page.tsx", "31-41"),
          file("app/api/proxy/[appId]/[entity]/route.ts", "50-62"),
        ],
      },
      {
        kind: "failures",
        id: "failures",
        star: "A",
        starWord: "Accidents",
        hand: "when something breaks",
        heading: "What the person sees then",
        rows: [
          {
            mark: "429",
            stamp: true,
            what: "The first model refuses, or sends nothing, before its first piece",
            does: "My server asks the second model from the start. The person waits longer and gets one whole answer.",
          },
          {
            mark: "mid-stream",
            what: "A model breaks in the middle of its answer",
            does: "The stream ends with an error. No second model is asked, and nothing is stored. The chat shows the error, and the person asks again.",
          },
          {
            mark: "every model",
            what: "Every model fails before a first piece",
            does: "The stream ends with the last error.",
          },
          {
            mark: "25 s",
            what: "A model is slow",
            does: "The browser gives up after 25 seconds and says so. The server's own limit is 60 seconds.",
          },
          {
            mark: "yellow box",
            what: "One part of the page is not valid",
            does: "A broken part becomes a yellow box with the reason, and its neighbours stay.",
          },
          {
            mark: "red box",
            what: "A valid part still throws while it is drawn",
            does: "An error boundary around each part shows a red box with a Retry button.",
          },
          {
            mark: "bad JSON",
            what: "The JSON in the editor is broken",
            does: "The preview names the line and the column, and does not try to draw.",
          },
          {
            mark: "404",
            stamp: true,
            what: "An app is private, or it is not there",
            does: "The same answer for both, so nobody learns which ids exist.",
          },
        ],
        sources: [
          file("lib/copilot-pipeline.ts", "68-150"),
          file("components/builder/CopilotFloatingPill.tsx", "113-114"),
          file("registry/index.tsx", "59-85"),
          file("components/builder/LivePreview.tsx", "88-95"),
          file("lib/app-access.ts", "81-99"),
        ],
      },
      {
        kind: "next",
        id: "next",
        hand: "what I would change",
        title: "Four changes, in the order I would make them",
        text: "Each one is a place where the code is weaker than its own rule.",
        items: [
          "Check an answer before it goes into the cache. Today any text that is not empty is kept for 7 days.",
          "Draw each part when it is complete, or collect the answer on the server, where a second model could still take over. Today the browser waits for the last piece before it draws, so the early pieces buy no earlier picture.",
          "Make Save and Publish one step for the database. Today the config is written first, then each table, then the register.",
          "Put the owner rule into the database too. Today only my server code keeps one owner away from another.",
        ],
        sources: [file("lib/copilot-pipeline.ts", "113-117"), file("components/builder/CopilotFloatingPill.tsx", "138-165"), file("actions/apps.ts", "307-410"), file("docs/decisions/002-service-role-vs-clerk-rls.md")],
      },
    ],
  },

  // ━━━ LOW LEVEL ━━━
  low: {
    holds: "tables, keys, doors and the hardest part",
    blocks: [
      {
        kind: "tables",
        id: "tables",
        star: "S",
        starWord: "Schema",
        hand: "the tables",
        heading: "A table for each entity, and a name that carries its app",
        say: "The entities come from a template or from the person. The model never names a table.",
        apart: "No line joins an entity's table to apps. Only its name does.",
        tables: [
          {
            name: "apps",
            what: "one row for one app",
            logo: "postgres",
            columns: [
              { name: "id", type: "uuid", rule: "random", key: "primary" },
              { name: "user_id", type: "text", rule: "the owner: the id that Clerk gives a person" },
              { name: "name", type: "text", rule: "not null" },
              { name: "config", type: "jsonb", rule: "the draft: its name, its page, its entities" },
              { name: "published_config", type: "jsonb", rule: "the copy that readers see. Null: not published" },
              { name: "created_at, updated_at", type: "timestamptz", rule: "a trigger sets updated_at" },
            ],
            rules: ["Every query of my server asks for the id and the owner.", "No code sets published_config back to null: there is no \"unpublish\"."],
          },
          {
            name: "app_schemas",
            what: "my register: one row for one entity of one app",
            logo: "postgres",
            columns: [
              { name: "id", type: "uuid", rule: "random", key: "primary" },
              { name: "app_id", type: "uuid", rule: "points at apps, and goes when its app goes", key: "unique" },
              { name: "table_name", type: "text", rule: "the entity's name, for example leads", key: "unique" },
              { name: "schema_definition", type: "jsonb", rule: "field name to Postgres type" },
            ],
            unique: "Save again is an upsert on this pair: one entity has one row, however often the app is saved.",
            rules: ["The data door asks this register before it touches a table. A table that my code did not register cannot be reached by a guessed name."],
          },
          {
            name: "app_{app id}_{entity}",
            what: "one table for each entity of each app",
            logo: "postgres",
            columns: [
              { name: "id", type: "uuid", rule: "random", key: "primary" },
              { name: "created_at", type: "timestamptz", rule: "now" },
              { name: "one per field", type: "1 of 4 types", rule: "text, numeric, boolean or timestamptz. 7 words of the config become these 4. Any other word is an error" },
            ],
            rules: ["No owner column and no link to apps: the name of the table carries the app.", "An existing table only gets new columns. A change of type is refused, and nothing is dropped."],
          },
        ],
        honest: "Read in the SQL files of the repository. This page says nothing about a live database.",
        sources: [file("sql/schema.sql", "5-39"), file("sql/rpc_ddl.sql", "72-151"), file("actions/schema.ts", "8-22"), file("lib/app-access.ts", "104-120")],
      },
      {
        kind: "drawers",
        id: "keys",
        hand: "the keys",
        heading: "What lies in Redis, and for how long",
        logo: "redis",
        groups: [
          {
            name: "The answers of a model",
            drawers: [
              { name: "copilot_cache:{version}:{the words}", holds: "the model's whole text for a new page", label: "7 days" },
              { name: "copilot_cache:{version}:{the words}:page:{hash}", holds: "the same for a change to a page. The hash is the start of the SHA-256 of that page's JSON", label: "7 days" },
            ],
          },
          {
            name: "The limits",
            drawers: [
              { name: "user:{person}", also: ["guest_ip:{address}"], holds: "every request to the Copilot, under the library's own prefix", label: "60 s", labelNote: "a sliding window" },
              { name: "appforge:guest_copilot_ip:{address}", holds: "the Copilot, for one guest", label: "1 hour", labelNote: "a sliding window" },
              { name: "appforge:public_read:proxy_public_read:{address}", holds: "reads of a table without a login", label: "60 s", labelNote: "a sliding window" },
            ],
          },
        ],
        notes: [
          "The words are made plain first: lower case, single spaces, no last full stop or question mark. So \"Build a CRM.\" and \"build  a crm\" are one key.",
          "The version in the key is the version of my prompt. I raise it by hand when the schemas change, and no old answer is found again.",
        ],
        honest: "The size of each limit is left out here on purpose.",
        sources: [file("lib/copilot-context.ts", "53-58"), file("lib/validation.ts", "10-19"), file("lib/rate-limit.ts", "50-81"), file("lib/app-access.ts", "42-67"), file("app/api/copilot/route.ts", "65-66")],
      },
      {
        kind: "sequence",
        id: "save",
        star: "T",
        starWord: "Timing",
        hand: "where the order matters",
        heading: "Save writes the config first, then each table, then the register",
        lanes: ["The browser", "My server", "Postgres"],
        steps: [
          { from: 0, to: 1, text: "saveAppConfig: the app's id, and the config as text" },
          { from: 1, to: 1, text: "An id of the open builder stops here. No session stops here. The text must be JSON." },
          { from: 1, to: 2, text: "UPDATE apps SET config, where the id is this app AND the owner is this person" },
          { from: 2, to: 1, text: "one row, or none: \"App not found or not owned by user\"" },
          { from: 1, to: 1, text: "The config is saved from here on. Now each entity, one after the other." },
          { from: 1, to: 2, text: "execute_app_ddl with three values: the app's id, the entity's name, the fields" },
          { from: 2, to: 1, text: "created, row level security on, every right of the public roles taken away" },
          { from: 1, to: 2, text: "the register row for this entity" },
          { from: 1, to: 0, text: "\"Draft Saved\", or \"Saving Failed\" with the first error" },
        ],
        honest:
          "These are separate steps, not one transaction. The first failure stops the loop: the config stays saved, and the entities before it keep their tables. Publish has the same shape, and there the public copy is written before the tables.",
        sources: [file("actions/apps.ts", "266-346"), file("actions/schema.ts", "48-150"), file("sql/rpc_ddl.sql", "84-96"), file("app/builder/[appId]/page.tsx", "489-515")],
      },
      {
        kind: "code",
        id: "first-piece",
        hand: "the hardest part",
        heading: "A second model, but only before the first piece",
        say: "My server asks the models in a fixed order: Groq, then Gemini with up to three keys. It waits for the first piece of an answer before it sends anything to the browser.",
        code: {
          filename: "lib/copilot-pipeline.ts, lines 67 to 77",
          language: "typescript",
          code: `// 1. Attempt to acquire the FIRST chunk
const firstResult = await iterator.next();

if (firstResult.done) {
  throw new Error(\`Provider '\${currentProvider.name}' produced an empty token stream.\`);
}

// 2. Commit to this provider: failover window is now CLOSED
controller.enqueue(encoder.encode(firstResult.value));
streamTextAccumulator += firstResult.value;
hasSentChunks = true;`,
          note: "Until the first piece is here, a failure only moves the loop to the next model. An answer without a single piece counts as a failure too. The line with enqueue is the point of no return: the browser now holds a piece of this model.",
          href: file("lib/copilot-pipeline.ts", "67-77").href,
        },
      },
      {
        kind: "code",
        id: "no-switch",
        heading: "After that, a break ends the answer",
        code: {
          filename: "lib/copilot-pipeline.ts, lines 103 to 109",
          language: "typescript",
          code: `// Emit a clean terminal stream error event so client can retry
controller.error(
  new Error(
    \`Stream failed mid-way on \${currentProvider.name}: \${(midStreamErr as Error).message || "Connection interrupted"}\`
  )
);
return;`,
          note: "These lines stand in the catch around the loop that sends the other pieces. The return leaves the whole function: the next model is not asked, and the line that stores the answer is not reached.",
          href: file("lib/copilot-pipeline.ts", "92-110").href,
        },
        honest:
          "The price: a stream that breaks in the middle is lost, and the person asks again. Half an answer of one model and the start of another is not JSON, so there is nothing to repair.",
        sources: [file("lib/copilot-pipeline.ts", "35-153"), file("app/api/copilot/route.ts", "119-150"), file("docs/decisions/001-failover-before-first-chunk.md")],
      },
      {
        kind: "live",
        id: "cut",
        hand: "try it",
        heading: "Where may the stream break?",
        live: "appforge",
        title: "Cut the stream",
        hint: "Choose where the first model breaks.",
        result: "Groq sent 1 of 3 pieces, then the stream broke. My server ended the answer with an error. Gemini was not asked, and nothing was stored.",
        source: file("lib/copilot-pipeline.ts"),
      },
      {
        kind: "routes",
        id: "doors",
        star: "A",
        starWord: "Access",
        hand: "the doors",
        heading: "Two doors, and who may use each",
        noun: "doors",
        marks: [
          { id: "everyone", label: "everyone", icon: "globe" },
          { id: "owner", label: "the owner", icon: "key" },
          { id: "reader", label: "a reader of a published app", icon: "eye" },
        ],
        routes: [
          { methods: ["POST"], path: "/api/copilot", marks: ["everyone"], who: "guests inside the guest limits", does: "The model door. Words and the page on the screen go in, a stream of plain text comes out." },
          { methods: ["GET"], path: "/api/proxy/{appId}/{entity}", marks: ["owner", "reader"], does: "The data door. The rows of one table: 100 by default, 1,000 at most, the newest first." },
          {
            methods: ["POST", "PUT", "PATCH", "DELETE"],
            path: "/api/proxy/{appId}/{entity}",
            marks: ["owner"],
            does: "Adds rows, changes one row or deletes one row. A field that the register does not know is refused. No screen of a built app uses these yet.",
          },
          { methods: ["GET"], path: "/apps/{id}", marks: ["everyone"], does: "The published copy of an app, part by part, or the 404 page." },
          { methods: ["GET"], path: "/builder/{id}", marks: ["owner"], also: [{ methods: ["GET"], path: "/builder/demo" }], who: "the demo: everyone", does: "The builder of one app. The open builder can never save." },
          { methods: ["action"], path: "saveAppConfig", marks: ["owner"], also: [{ methods: ["action"], path: "publishAppConfig" }], does: "Writes the draft, or the draft and the public copy, then makes the tables." },
          { methods: ["action"], path: "deleteApp", marks: ["owner"], also: [{ methods: ["action"], path: "renameApp" }], does: "The row of one app. Each query asks for the id and the owner." },
          { methods: ["GET"], path: "/api/health", marks: ["everyone"], does: "Reads one id from apps and answers only \"ok\". It waits 5 seconds at most." },
        ],
        no: {
          title: "How a door says no",
          codes: [
            { code: "400", means: "a bad id, or a field or a column that the register does not know" },
            { code: "401", means: "a write without a login" },
            { code: "404", means: "not there, private or not yours: one answer for all three" },
            { code: "429", means: "a limit says no" },
            { code: "503", means: "the entity is in the register, but its table is missing" },
          ],
        },
        sources: [
          file("app/api/copilot/route.ts"),
          file("app/api/proxy/[appId]/[entity]/route.ts"),
          file("lib/app-access.ts", "21-126"),
          file("lib/proxy-helpers.ts", "29-118"),
          file("actions/apps.ts"),
          file("lib/sandbox.ts"),
          file("app/api/health/route.ts"),
        ],
      },
      {
        kind: "words",
        id: "safety",
        hand: "safety, short",
        heading: "Postgres refuses everybody but my server. My server decides who owns what.",
        items: [
          {
            title: "In the database",
            text: "The public key can do nothing. Row level security is on without a single policy, and the public roles have no rights, also on tables that do not exist yet. Tests ask Postgres with the public key and expect a refusal.",
          },
          {
            title: "In my server code",
            text: "Postgres does not know owners: my server uses the service key, which passes row level security. So one owner is kept away from another by my code alone: every query on apps asks for the id and the owner. Tests act as a second person against the first person's app and expect a 404.",
          },
          {
            title: "Who may make a table",
            text: "Only a signed-in owner, and only through one function. Names and types are checked twice, in TypeScript and again inside Postgres.",
            list: ["No SQL text leaves my server: only three values.", "Names are quoted by Postgres, never pasted into a statement.", "A test sends a field name with DROP TABLE in it, and the table apps is still there."],
          },
        ],
        honest: "This is what the SQL files and the tests of the repository do, on a test database. The page does not claim more than that.",
        sources: [
          file("sql/migrations/20261118_fix_published_apps_leak.sql"),
          file("lib/insforge-server.ts", "28-35"),
          file("lib/app-access.ts", "81-99"),
          file("actions/schema.ts", "34-128"),
          file("sql/rpc_ddl.sql", "12-96"),
          file("tests/cross-tenant-hardening.test.ts"),
        ],
      },
    ],
  },

  // ━━━ RESULT ━━━
  result: {
    heading: "What it gave",
    summary: "A page that a model wrote and that cannot run code, an answer that never comes from two models, and a database that answers only to my server. And one honest number: how often the model's page was whole.",
    blocks: [
      {
        kind: "numbers",
        id: "numbers",
        hand: "measured",
        numbers: [
          {
            value: "48 of 59",
            label: "prompts that got an answer gave a whole valid page (81.4 %)",
            how: `${RUN} Whole means: a list that is not empty, every part of the top level valid, at least one Header.`,
          },
          {
            value: "141 of 152",
            label: "parts of the top level were valid (92.8 %)",
            how: "The same run, counted over the 59 prompts that got an answer.",
          },
          {
            value: "8 of 67",
            label: "prompts that the first model refused with 429",
            how: "The same run. It stopped at prompt 67 of 100 because of Groq's limits. With these 8 counted as failures: 48 of 67.",
          },
          {
            value: "1 of 100",
            label: "prompts that the second model answered before its free quota ended",
            how: "The same script and the same day, with gemini-2.5-flash on its free quota.",
          },
        ],
        honest: `${BEFORE_STRICT} EVALS.md says that no new run was made under the strict schemas. The run of this model has no valid times, so this page gives none.`,
        sources: [file("EVALS.md"), file("scripts/run-evals.mjs")],
      },
      {
        kind: "proof",
        id: "proof",
        title: "The tests and notes behind this page",
        text: `I read them at commit ${APPFORGE_AT}. I did not run them for this page.`,
        files: [
          file("tests/copilot-pipeline.test.ts"),
          file("tests/cross-tenant-hardening.test.ts"),
          file("tests/builder-smoke.test.tsx"),
          file("tests/copilot-edit-context.test.ts"),
          file("tests/app-access.test.ts"),
          file("docs/decisions/001-failover-before-first-chunk.md"),
          file("docs/decisions/002-service-role-vs-clerk-rls.md"),
        ],
      },
    ],
  },
};
