// The development server compiles three.js's `typeof window` check to "true", workers included, and
// three.js then touches `window` as it loads. A worker has no window, so its own global stands in for
// one. The worker imports this before anything else.
const scope = globalThis as { window?: unknown };
scope.window ??= globalThis;

export {};
