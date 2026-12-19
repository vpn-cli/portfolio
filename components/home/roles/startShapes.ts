// Starts the workers that build the stage's shapes (see useShapes.ts). Two share the work, since
// MiniVipin takes as long to build as the other props together, so the stage is ready sooner. They
// start with the stage, which sets up its canvas well before they finish. Started earlier, the shapes
// could arrive first, and the page would set up the canvas and every prop in one long stall instead
// of two shorter ones.

export type Part = "figure" | "props";

let started: Record<Part, Promise<unknown>> | null = null;

function build(part: Part) {
  return new Promise<unknown>((resolve, reject) => {
    const worker = new Worker(new URL("./shapes.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event) => {
      worker.terminate();
      resolve(event.data);
    };
    worker.onerror = worker.onmessageerror = () => {
      worker.terminate();
      reject(new Error(`The stage's ${part} couldn't be built in a worker`));
    };
    worker.postMessage(part);
  });
}

// The shapes the workers will send, packed. Null where workers can't run.
export function startBuildingShapes() {
  if (!started && typeof Worker !== "undefined") started = { figure: build("figure"), props: build("props") };
  return started;
}
