// lead: one plain sentence per project, restating what the repo, README and metrics already show.
export const PROJECT_WORK_META: Record<
  string,
  { lead: string; builtWith: string; description: string; diagramCaption?: string }
> = {
  appforge: {
    lead: "Describe an app in a sentence. AppForge builds the interface and the Postgres tables behind it.",
    builtWith: "Next.js 16 · Zod AST · Groq / Gemini",
    description:
      "AI app builder with pre-first-chunk failover, strict Zod AST validation (81.4% eval pass rate, 92.8% valid nodes), and parameterized Postgres DDL.",
  },
  sockets: {
    lead: "Live scores pushed to every fan across multiple Node.js servers, with nothing lost on the way.",
    builtWith: "Node.js · WebSockets · Redis 7",
    description:
      "Horizontally scaled WebSocket sports cluster verified across 625,000 deliveries (0 lost, 98.649% ≤ 400ms) with 500-seq pause dedupe and coalesced replay.",
  },
  "stream-mart": {
    lead: "A store backend that keeps taking orders while Kafka is down, and fulfils them all once it is back.",
    builtWith: "Kafka KRaft · PostgreSQL · SKIP LOCKED",
    description:
      "Event-driven backend with SKIP LOCKED outbox relays and idempotent eachBatch consumers delivering 320 checkouts/s (6.6×) at zero lag.",
    diagramCaption:
      "Diagram of the transactional outbox in payment-service, drawn from the repo. StreamMart is a backend with no UI of its own.",
  },
  woodnote: {
    lead: "Small sounds for presses, tabs and typing, all in one key. The ones you hear on this site come from it.",
    builtWith: "TypeScript · Web Audio API · GitHub Actions",
    description:
      "An npm package of 39 interface sounds made with the Web Audio API: no audio files, no dependencies, 10.5 kB in all. It picks each sound from a control's role, and comes in four kits, twelve keys and three scales.",
  },
};
