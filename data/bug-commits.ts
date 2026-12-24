// Generated from the real commits behind each case study's bugs: the subject, date and diffstat as
// git reports them, and one excerpt copied line for line from the commit's diff. Do not edit by hand;
// change a pick and regenerate it from the commit instead.

export interface BugCommitFile {
  path: string;
  add: number;
  del: number;
}

export interface BugCommit {
  subject: string;
  /** Commit date, YYYY-MM-DD. */
  date: string;
  /** The files that changed most, largest first. */
  files: BugCommitFile[];
  /** Files left out of `files`, including binary ones. */
  moreFiles: number;
  totals: { add: number; del: number; count: number };
  /** Diff lines as they appear in the commit, each starting with "+", "-" or a space. */
  excerpt: { file: string; hunks: string[][] };
}

export const BUG_COMMITS: Record<string, BugCommit> = {
  "7043f88": {
    "subject": "fix(builder): fix copilot floating panel size collapse and workspace clipping",
    "date": "2026-11-25",
    "files": [
      {
        "path": "app/builder/[appId]/page.tsx",
        "add": 11,
        "del": 10
      },
      {
        "path": "components/builder/CopilotFloatingPill.tsx",
        "add": 2,
        "del": 2
      },
      {
        "path": "context/progress-tracker.md",
        "add": 1,
        "del": 0
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 14,
      "del": 12,
      "count": 3
    },
    "excerpt": {
      "file": "components/builder/CopilotFloatingPill.tsx",
      "hunks": [
        [
          "             style={{",
          "-              width: \"min(520px, calc(100% - 32px))\",",
          "-              height: \"min(560px, calc(100% - 32px))\",",
          "+              width: \"min(480px, calc(100vw - 32px))\",",
          "+              height: \"min(540px, calc(100vh - 120px))\",",
          "               borderRadius: 16,"
        ]
      ]
    }
  },
  "36e5b12": {
    "subject": "fix(perf): eliminate motion from landing bundle using CSS sliding indicator",
    "date": "2026-11-24",
    "files": [
      {
        "path": "components/builder/CopilotFloatingPill.tsx",
        "add": 200,
        "del": 166
      },
      {
        "path": "components/layout/Navbar.tsx",
        "add": 111,
        "del": 103
      },
      {
        "path": "components/home/HomeTopBar.tsx",
        "add": 54,
        "del": 15
      },
      {
        "path": "app/builder/[appId]/page.tsx",
        "add": 22,
        "del": 29
      },
      {
        "path": "components/layout/ThemeToggle.tsx",
        "add": 10,
        "del": 17
      }
    ],
    "moreFiles": 3,
    "totals": {
      "add": 405,
      "del": 343,
      "count": 8
    },
    "excerpt": {
      "file": "components/layout/Navbar.tsx",
      "hunks": [
        [
          " import Link from \"next/link\";",
          " import { usePathname } from \"next/navigation\";",
          "-import { motion, Variants, AnimatePresence } from \"framer-motion\";",
          "-import { MOTION_TOKENS } from \"@/lib/motion-tokens\";",
          " import { Button } from \"@/components/ui/button\";"
        ]
      ]
    }
  },
  "b5507ee": {
    "subject": "feat(builder): replace split-pane divider with react-resizable-panels and robust drag overlay",
    "date": "2026-11-24",
    "files": [
      {
        "path": "app/builder/[appId]/page.tsx",
        "add": 316,
        "del": 219
      },
      {
        "path": "scripts/verify-builder-resize.mjs",
        "add": 334,
        "del": 0
      },
      {
        "path": "components/ui/resizable.tsx",
        "add": 74,
        "del": 0
      },
      {
        "path": "components/builder/ConfigEditor.tsx",
        "add": 22,
        "del": 2
      },
      {
        "path": "components/builder/LivePreview.tsx",
        "add": 9,
        "del": 2
      }
    ],
    "moreFiles": 2,
    "totals": {
      "add": 767,
      "del": 223,
      "count": 7
    },
    "excerpt": {
      "file": "app/builder/[appId]/page.tsx",
      "hunks": [
        [
          "+        {/* Transparent Drag Overlay: while dragging, prevents Monaco / iframe from swallowing mouse events or hiding cursor */}",
          "+        {isHandleDragging && (",
          "+          <div",
          "+            className=\"fixed inset-0 z-50 cursor-col-resize select-none bg-transparent pointer-events-auto\"",
          "+            aria-hidden=\"true\"",
          "+          />",
          "+        )}"
        ]
      ]
    }
  },
  "1bcf981": {
    "subject": "feat(landing): replace Paper Shaders with custom native mesh shader (Gate b)",
    "date": "2026-11-23",
    "files": [
      {
        "path": "components/home/NativeMeshShader.tsx",
        "add": 353,
        "del": 0
      },
      {
        "path": "lib/shader-tokens.ts",
        "add": 81,
        "del": 4
      },
      {
        "path": "components/home/HeroMeshBackground.tsx",
        "add": 24,
        "del": 18
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 458,
      "del": 22,
      "count": 3
    },
    "excerpt": {
      "file": "components/home/NativeMeshShader.tsx",
      "hunks": [
        [
          "+    // Async compile using KHR_parallel_shader_compile if available",
          "+    const ext = gl.getExtension(\"KHR_parallel_shader_compile\");"
        ],
        [
          "+      // Async poll via KHR_parallel_shader_compile without blocking main thread",
          "+      const poll = () => {",
          "+        if (destroyed) return;",
          "+        const complete = gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR);",
          "+        if (complete) {",
          "+          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {",
          "+            onProgramLinked();"
        ]
      ]
    }
  },
  "5c7f584": {
    "subject": "fix(infra): pass consumer and relay env vars in docker-compose, fix payment outbox pruner SQL, and enforce clean Kafka/container resets in benchmark runner",
    "date": "2026-11-18",
    "files": [
      {
        "path": "benchmarks/run-consumer-experiment.js",
        "add": 53,
        "del": 18
      },
      {
        "path": "docker-compose.yml",
        "add": 8,
        "del": 0
      },
      {
        "path": "order-service/db/index.js",
        "add": 2,
        "del": 1
      },
      {
        "path": "payment-service/worker.js",
        "add": 1,
        "del": 2
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 64,
      "del": 21,
      "count": 4
    },
    "excerpt": {
      "file": "docker-compose.yml",
      "hunks": [
        [
          "       - PORT=8000",
          "       - DATABASE_URL=postgresql://postgres:postgres@postgres:5432/streammart",
          "       - DB_POOL_MAX=${DB_POOL_MAX:-10}",
          "+      - RELAY_BATCH_SEND=${RELAY_BATCH_SEND:-true}",
          "+      - RELAY_BUSY_PAUSE_MS=${RELAY_BUSY_PAUSE_MS:-25}",
          "+      - OUTBOX_RETENTION_HOURS=${OUTBOX_RETENTION_HOURS:-1}",
          "       - KAFKA_BROKERS=kafka:9092"
        ]
      ]
    }
  },
  "d7069ab": {
    "subject": "fix(gateway): centralize JWT_SECRET validation in config.js with no fallback",
    "date": "2026-11-18",
    "files": [
      {
        "path": "api-gateway/tests/auth.test.js",
        "add": 106,
        "del": 2
      },
      {
        "path": "api-gateway/config.js",
        "add": 11,
        "del": 0
      },
      {
        "path": "api-gateway/auth.middleware.js",
        "add": 1,
        "del": 2
      },
      {
        "path": "api-gateway/index.js",
        "add": 1,
        "del": 2
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 119,
      "del": 6,
      "count": 4
    },
    "excerpt": {
      "file": "api-gateway/config.js",
      "hunks": [
        [
          "+const MIN_JWT_SECRET_LENGTH = 32;",
          "+",
          "+const secret = process.env.JWT_SECRET;",
          "+",
          "+if (typeof secret !== \"string\" || secret.trim().length < MIN_JWT_SECRET_LENGTH) {",
          "+  throw new Error(",
          "+    `Missing or invalid JWT_SECRET: must be set and at least ${MIN_JWT_SECRET_LENGTH} characters long (generate one with: openssl rand -hex 32)`",
          "+  );",
          "+}",
          "+",
          "+export const JWT_SECRET = secret;"
        ]
      ]
    }
  },
  "177b1aa": {
    "subject": "perf(gateway,payment): optimize throughput with connection pooling, proxy keep-alive, and jwt verification cache",
    "date": "2026-11-18",
    "files": [
      {
        "path": "api-gateway/auth.middleware.js",
        "add": 25,
        "del": 0
      },
      {
        "path": "api-gateway/index.js",
        "add": 11,
        "del": 0
      },
      {
        "path": "payment-service/db/index.js",
        "add": 4,
        "del": 2
      },
      {
        "path": "docker-compose.yml",
        "add": 1,
        "del": 0
      }
    ],
    "moreFiles": 18,
    "totals": {
      "add": 41,
      "del": 2,
      "count": 22
    },
    "excerpt": {
      "file": "api-gateway/index.js",
      "hunks": [
        [
          "+// Reusable HTTP Agent with TCP keep-alive to avoid socket teardown and handshake overhead",
          "+const paymentProxyHttpAgent = new http.Agent({",
          "+  keepAlive: true,",
          "+  maxSockets: 200,",
          "+  maxFreeSockets: 50,",
          "+  timeout: 60000,",
          "+  keepAliveMsecs: 30000,",
          "+});"
        ],
        [
          "   createProxyMiddleware({",
          "     target: process.env.PAYMENT_SERVICE_URL || \"http://payment-service:8000\",",
          "     changeOrigin: true,",
          "+    agent: paymentProxyHttpAgent,"
        ]
      ]
    }
  },
  "77e9b9c": {
    "subject": "feat(payment): split liveness (/health) and relay status (/relay-status) checks",
    "date": "2026-11-18",
    "files": [
      {
        "path": "scripts/test-relay-startup.js",
        "add": 44,
        "del": 17
      },
      {
        "path": "payment-service/index.js",
        "add": 7,
        "del": 3
      },
      {
        "path": "payment-service/tests/payment.test.js",
        "add": 7,
        "del": 1
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 58,
      "del": 21,
      "count": 3
    },
    "excerpt": {
      "file": "payment-service/index.js",
      "hunks": [
        [
          "-// Health Check for Docker Compose and Kubernetes probes",
          "-// Returns 503 Service Unavailable if the outbox relay loop is not actively running",
          "+// Liveness Check: returns 200 while the payment-service process is alive and responsive",
          " app.get(\"/health\", (req, res) => {",
          "+  return res.status(200).send(\"Payment Service OK\");",
          "+});",
          "+",
          "+// Relay Status Check: returns 200 if relay loop is active, 503 if disconnected from Kafka",
          "+app.get(\"/relay-status\", (req, res) => {",
          "   if (!isRelayRunning()) {",
          "     return res.status(503).send(\"Payment Service Relay Loop Not Running\");",
          "   }",
          "-  return res.status(200).send(\"Payment Service OK\");",
          "+  return res.status(200).send(\"Payment Service Relay Running\");",
          " });"
        ]
      ]
    }
  },
  "494fd0c": {
    "subject": "fix(ws): await redis channel subscription before acknowledging subscribed",
    "date": "2026-11-18",
    "files": [
      {
        "path": "sportz-websockets-main/src/ws/server.js",
        "add": 15,
        "del": 5
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 15,
      "del": 5,
      "count": 1
    },
    "excerpt": {
      "file": "sportz-websockets-main/src/ws/server.js",
      "hunks": [
        [
          "-    function subscribe(matchId, socket) {",
          "+    async function subscribe(matchId, socket) {",
          "+        let subPromise = null;",
          "         if (!matchSubscribers.has(matchId)) {",
          "             matchSubscribers.set(matchId, new Set());",
          "             if (activeSub) {",
          "-                activeSub.subscribe(getMatchChannel(matchId)).catch(() => { });",
          "+                const rawSub = activeSub.subscribe(getMatchChannel(matchId)).catch(() => { });",
          "+                if (activeSub.status === 'ready') {",
          "+                    subPromise = Promise.race([",
          "+                        rawSub,",
          "+                        new Promise((resolve) => setTimeout(resolve, 200)),",
          "+                    ]);",
          "+                }"
        ]
      ]
    }
  },
  "7c698d9": {
    "subject": "fix(resilience): disable offline queue and dedupe by seq to ensure exactly-once delivery on Docker unpause across 2 instances",
    "date": "2026-11-18",
    "files": [
      {
        "path": "sportz-websockets-main/scripts/docker-pause-test.js",
        "add": 140,
        "del": 57
      },
      {
        "path": "sportz-websockets-main/src/ws/server.js",
        "add": 39,
        "del": 0
      },
      {
        "path": "sportz-websockets-main/src/redis/redis.js",
        "add": 1,
        "del": 0
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 180,
      "del": 57,
      "count": 3
    },
    "excerpt": {
      "file": "sportz-websockets-main/src/ws/server.js",
      "hunks": [
        [
          "+    const recentlyBroadcastSeq = new Map();",
          "+",
          "+    function recordLocalSeq(matchId, seq) {",
          "+        if (seq === undefined || seq === null) return;",
          "+        let set = recentlyBroadcastSeq.get(matchId);",
          "+        if (!set) {",
          "+            set = new Set();",
          "+            recentlyBroadcastSeq.set(matchId, set);",
          "+        }",
          "+        set.add(seq);",
          "+        if (set.size > 500) {",
          "+            const first = set.values().next().value;",
          "+            set.delete(first);",
          "+        }"
        ]
      ]
    }
  },
  "511ed6d": {
    "subject": "fix(arcjet): pass ipSrc from TRUST_PROXY client IP and log non-allowed/error decisions loudly",
    "date": "2026-11-18",
    "files": [
      {
        "path": "sportz-websockets-main/src/arcjet.js",
        "add": 211,
        "del": 19
      },
      {
        "path": "sportz-websockets-main/src/ws/server.js",
        "add": 36,
        "del": 8
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 247,
      "del": 27,
      "count": 2
    },
    "excerpt": {
      "file": "sportz-websockets-main/src/arcjet.js",
      "hunks": [
        [
          "+export function buildProtectOptions(clientIp, logger = console) {",
          "+    const normalized = normalizeIp(clientIp);",
          "+    if (normalized && net.isIP(normalized) !== 0) {",
          "+        return { ipSrc: normalized };",
          "+    }"
        ]
      ]
    }
  },
  "af97a52": {
    "subject": "feat(db): enforce localhost-only database guard for tests and benchmarks",
    "date": "2026-11-18",
    "files": [
      {
        "path": "sportz-websockets-main/src/db/guard.js",
        "add": 127,
        "del": 0
      },
      {
        "path": "sportz-websockets-main/test/db-guard.test.js",
        "add": 92,
        "del": 9
      },
      {
        "path": "sportz-websockets-main/src/db/db.js",
        "add": 9,
        "del": 30
      },
      {
        "path": "sportz-websockets-main/test/setup.js",
        "add": 6,
        "del": 30
      },
      {
        "path": "sportz-websockets-main/src/db/bootstrap-env.js",
        "add": 29,
        "del": 0
      }
    ],
    "moreFiles": 1,
    "totals": {
      "add": 264,
      "del": 70,
      "count": 6
    },
    "excerpt": {
      "file": "sportz-websockets-main/src/db/guard.js",
      "hunks": [
        [
          "+  // 2. Only localhost / 127.0.0.1 allowed unless ALLOW_REMOTE_TEST_DB=true",
          "+  if (!isAllowedLocalHost(hostname)) {",
          "+    if (!allowRemote) {",
          "+      throw new Error(",
          "+        `🚨 [SAFETY GUARD REFUSAL] Refusing to execute ${context} against non-local database host: \"${parsed.hostname}\". ` +",
          "+        `Only localhost or 127.0.0.1 is allowed by default. ` +",
          "+        `Set ALLOW_REMOTE_TEST_DB=true to explicitly allow a non-production remote test database.`",
          "+      );",
          "+    }"
        ]
      ]
    }
  },
  "9b8c00e": {
    "subject": "fix: a new engine's first sound is as loud as the ones after it",
    "date": "2026-12-22",
    "files": [
      {
        "path": "test/browser.test.mjs",
        "add": 18,
        "del": 10
      },
      {
        "path": "src/synth.ts",
        "add": 9,
        "del": 0
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 27,
      "del": 10,
      "count": 2
    },
    "excerpt": {
      "file": "src/synth.ts",
      "hunks": [
        [
          "   limiter.ratio.value = 12;",
          "   limiter.attack.value = 0.002;",
          "   limiter.release.value = 0.1;",
          "+  // A new limiter in Chrome starts fully pressed down and lets go over its release, holding the first",
          "+  // sound 5 to 12 dB down: the first press on a page, or the first after a kit changes. For its first",
          "+  // 100 ms it is slow to press down and quick to let go, so nothing in that time is held under it.",
          "+  // (0.001, not 0, in case a browser divides by it.)",
          "+  const now = ctx.currentTime;",
          "+  limiter.attack.setValueAtTime(1, now);",
          "+  limiter.attack.setValueAtTime(0.002, now + 0.1);",
          "+  limiter.release.setValueAtTime(0.001, now);",
          "+  limiter.release.setValueAtTime(0.1, now + 0.1);",
          "   const master = ctx.createGain();",
          "   master.gain.value = level;",
          "   limiter.connect(master).connect(ctx.destination);"
        ]
      ]
    }
  },
  "8fec82d": {
    "subject": "fix: sounds asked for before the first press no longer pile up on it",
    "date": "2026-12-23",
    "files": [
      {
        "path": "src/sounds.ts",
        "add": 35,
        "del": 20
      },
      {
        "path": "test/browser.test.mjs",
        "add": 39,
        "del": 0
      },
      {
        "path": "README.md",
        "add": 1,
        "del": 1
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 75,
      "del": 21,
      "count": 3
    },
    "excerpt": {
      "file": "src/sounds.ts",
      "hunks": [
        [
          "+/** How long a sound asked for while the browser holds audio may wait for it. Any later, it is stale. */",
          "+const FRESH_MS = 500;"
        ],
        [
          " export function playSound(name: PlayableSound, options: SoundOptions = {}) {",
          "   if (!known(name) || (!isSoundEnabled() && !options.force)) return;",
          "-  const e = liveEngine();",
          "-  if (!e) return;",
          "-  const now = e.ctx.currentTime;",
          "-  // The same sound twice within a blink is one press heard twice: keep the first.",
          "-  const gap = name.startsWith(\"key\") ? 0.012 : 0.04;",
          "-  if (now - (lastPlayed.get(name) ?? -1) < gap) return;",
          "+  if (!liveEngine()) return;",
          "+  // The same sound twice within a blink is one press heard twice: keep the first. Timed by the wall",
          "+  // clock, since the audio clock stands still while the browser holds audio.",
          "+  const now = performance.now();",
          "+  const gap = name.startsWith(\"key\") ? 12 : 40;",
          "+  if (now - (lastPlayed.get(name) ?? -Infinity) < gap) return;",
          "   lastPlayed.set(name, now);",
          "-  perform(e, name, now + 0.004, options);",
          "+  playWhenLive(name, options, FRESH_MS);",
          " }"
        ]
      ]
    }
  },
  "2743d05": {
    "subject": "fix: a scroll on a touch screen no longer plays a tap",
    "date": "2026-12-23",
    "files": [
      {
        "path": "src/attach.ts",
        "add": 29,
        "del": 5
      },
      {
        "path": "test/browser.test.mjs",
        "add": 33,
        "del": 0
      },
      {
        "path": "README.md",
        "add": 1,
        "del": 1
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 63,
      "del": 6,
      "count": 3
    },
    "excerpt": {
      "file": "src/attach.ts",
      "hunks": [
        [
          "+  // A finger that lands on a link may be starting a scroll, so a touch is heard on the click it turns",
          "+  // into, and not at all if it turns into a scroll. Its sound is still chosen as the finger lands, when",
          "+  // a mouse press's is, before the control has changed.",
          "+  let touched: { el: Element; cue: Cue } | null = null;",
          "+",
          "   const handlePointer = (event: Event) => {",
          "     const pointer = event as PointerEvent;",
          "+    touched = null;",
          "     if (pointer.button !== 0) return;",
          "+    if (pointer.pointerType === \"touch\") {",
          "+      const el = (pointer.target as Element | null)?.closest?.(PRESSABLE);",
          "+      const cue = el ? cueFor(el) : null;",
          "+      if (el && cue) touched = { el, cue };",
          "+      return;",
          "+    }",
          "     press(pointer.target, pointer.clientX / window.innerWidth);",
          "   };",
          " "
        ]
      ]
    }
  },
  "cb8180c": {
    "subject": "fix: hear a checkbox input with role=switch once, and hear checkbox and menu item roles",
    "date": "2026-12-23",
    "files": [
      {
        "path": "test/cues.test.mjs",
        "add": 20,
        "del": 0
      },
      {
        "path": "test/browser.test.mjs",
        "add": 16,
        "del": 0
      },
      {
        "path": "src/attach.ts",
        "add": 11,
        "del": 4
      },
      {
        "path": "src/cues.ts",
        "add": 10,
        "del": 3
      },
      {
        "path": "README.md",
        "add": 3,
        "del": 2
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 60,
      "del": 9,
      "count": 5
    },
    "excerpt": {
      "file": "src/attach.ts",
      "hunks": [
        [
          "+  // An <input> checkbox given a role (role=\"switch\" is common) is still a checkbox: its change is heard,",
          "+  // so its press is not, or it would sound twice.",
          "+  const pressableAt = (target: EventTarget | null) => {",
          "+    const el = (target as Element | null)?.closest?.(PRESSABLE) ?? null;",
          "+    return el && !isHeardOnChange(el) ? el : null;",
          "+  };",
          "+",
          "   const press = (pressed: EventTarget | null, x?: number) => {",
          "-    const el = (pressed as Element | null)?.closest?.(PRESSABLE);",
          "+    const el = pressableAt(pressed);",
          "     if (!el) return;",
          "     const cue = cueFor(el);",
          "     if (cue) playSound(cue.name, { x: x ?? across(el), step: cue.step });"
        ]
      ]
    }
  },
  // punkrose: the design faults in its case study, from github.com/vpn-cli/spotify-wrapper.
  "78859d3": {
    "subject": "feat(lyrics): depth again, centred lines that get softer and fainter away from the current one",
    "date": "2026-12-24",
    "files": [
      {
        "path": "src/components/music/lyrics/__tests__/LyricLines.depth.test.tsx",
        "add": 100,
        "del": 0
      },
      {
        "path": "src/components/music/lyrics/LyricLines.tsx",
        "add": 56,
        "del": 21
      },
      {
        "path": "src/components/music/lyrics/lyrics.css",
        "add": 62,
        "del": 1
      },
      {
        "path": "src/components/music/lyrics/LyricsView.tsx",
        "add": 12,
        "del": 12
      },
      {
        "path": "src/components/music/lyrics/useLyricsScroll.ts",
        "add": 19,
        "del": 3
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 249,
      "del": 37,
      "count": 5
    },
    "excerpt": {
      "file": "src/components/music/lyrics/lyrics.css",
      "hunks": [
        [
          "+/* The depth of a line (LyricLines sets the two values by the distance from the current line). */",
          "+.lyric-line {",
          "+  opacity: var(--line-opacity, 1);",
          "+  filter: var(--line-filter, none);",
          "+}",
          "+",
          "+.lyric-line-active,",
          "+.lyric-line-sung {",
          "+  color: var(--color-dark);",
          "+}",
          "+",
          "+.lyric-line-upcoming {",
          "+  color: var(--lyric-dim);",
          "+}"
        ]
      ]
    }
  },
  "5871b64": {
    "subject": "feat(player): one layout with and without a song, and a lower record box on low computer screens",
    "date": "2026-12-24",
    "files": [
      {
        "path": "src/components/music/now-playing/NowPlayingPanel.tsx",
        "add": 100,
        "del": 172
      },
      {
        "path": "src/components/music/now-playing/__tests__/emptyPlayer.test.tsx",
        "add": 82,
        "del": 0
      },
      {
        "path": "src/components/music/now-playing/recordParts.tsx",
        "add": 60,
        "del": 0
      },
      {
        "path": "src/components/music/now-playing/VinylRecord.tsx",
        "add": 3,
        "del": 44
      },
      {
        "path": "src/components/music/now-playing/now-playing.css",
        "add": 27,
        "del": 0
      }
    ],
    "moreFiles": 6,
    "totals": {
      "add": 288,
      "del": 227,
      "count": 11
    },
    "excerpt": {
      "file": "src/components/music/now-playing/__tests__/emptyPlayer.test.tsx",
      "hunks": [
        [
          "+  // A second drawing for \"no song\" was forgotten once: it kept the look of the first version.",
          "+  it.each([",
          "+    ['a song', SONG],",
          "+    ['no song', null],",
          "+  ])('has the paper box, the road and the strip of controls with %s', (_, song) => {",
          "+    const container = openPlayer(song);",
          "+    expect(container.querySelector('.mw-np-stage .mw-np-stage-tape')).not.toBeNull();",
          "+    expect(container.querySelector('.mw-np-stage .vinyl-tonearm')).not.toBeNull();",
          "+    expect(container.querySelector('.mw-np-song')).not.toBeNull();",
          "+    expect(screen.getByTestId('np-road')).toBeTruthy();",
          "+    expect(screen.getByTestId('np-main-controls').className).toContain('mw-deck');",
          "+  });"
        ]
      ]
    }
  },
  "bd3e394": {
    "subject": "fix(now-playing): the flying cover has the album's color in its shadow, not a fixed pink",
    "date": "2026-12-25",
    "files": [
      {
        "path": "src/components/music/now-playing/now-playing.css",
        "add": 5,
        "del": 0
      },
      {
        "path": "src/components/music/now-playing/NowPlayingPanel.tsx",
        "add": 1,
        "del": 1
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 6,
      "del": 1,
      "count": 2
    },
    "excerpt": {
      "file": "src/components/music/now-playing/now-playing.css",
      "hunks": [
        [
          "   pointer-events: none;",
          " }",
          " ",
          "+/* The cover that flies between the record and the mini player. Its shadow has the album's color, as the record. */",
          "+.mw-np-flying-cover {",
          "+  box-shadow: 0 8px 24px color-mix(in srgb, var(--color-vibrant) 34%, transparent), 0 0 0 1px var(--color-muted);",
          "+}"
        ]
      ]
    }
  },
  "dfff7af": {
    "subject": "fix(header): the search field keeps its 44px height with the new edge",
    "date": "2026-12-24",
    "files": [
      {
        "path": "src/components/music/layout/PlayerHeader.tsx",
        "add": 1,
        "del": 1
      }
    ],
    "moreFiles": 0,
    "totals": {
      "add": 1,
      "del": 1,
      "count": 1
    },
    "excerpt": {
      "file": "src/components/music/layout/PlayerHeader.tsx",
      "hunks": [
        [
          "           aria-label=\"Search songs, artists, playlists\"",
          "           aria-keyshortcuts=\"Control+K Meta+K\"",
          "           title={isMobile ? undefined : \"Search (Ctrl+K)\"}",
          "-          className=\"mw-paper-field relative w-full min-h-[42px] rounded-full pl-9 pr-10 py-2 font-pixel text-base sm:text-body pointer-coarse:text-base text-[var(--color-dark)] placeholder:text-[var(--color-dark)]/75\"",
          "+          className=\"mw-paper-field relative w-full min-h-[44px] rounded-full pl-9 pr-10 py-2 font-pixel text-base sm:text-body pointer-coarse:text-base text-[var(--color-dark)] placeholder:text-[var(--color-dark)]/75\"",
          "         />"
        ]
      ]
    }
  },
};
