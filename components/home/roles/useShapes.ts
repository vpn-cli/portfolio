"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { unpack } from "./pack";
import { buildShapes, type Shapes } from "./shapes";
import { startBuildingShapes } from "./startShapes";

// The stage's shapes take a few hundred milliseconds of sums to build, enough to stall the page if it
// built them itself. Workers build them while the intro plays (see startShapes.ts), and the page only
// receives them. If the workers can't run, the page builds them itself after all, as it used to.

const ShapesContext = createContext<Shapes | null>(null);
export const ShapesProvider = ShapesContext.Provider;

let built: Shapes | null = null;
let building: Promise<Shapes> | null = null;

function buildHere() {
  return new Promise<Shapes>((resolve) => setTimeout(() => resolve(buildShapes())));
}

function receive() {
  const started = startBuildingShapes();
  if (!started) return Promise.reject(new Error("Workers can't run here"));
  return Promise.all([started.figure, started.props]).then(
    ([figure, props]) => ({ ...(unpack(figure) as object), ...(unpack(props) as object) }) as Shapes
  );
}

function loadShapes() {
  if (!building) building = receive().catch(buildHere).then((shapes) => (built = shapes));
  return building;
}

// Starts building the shapes, once, and gives them when they are ready. Once built, they stay for the
// next visit to the page.
export function useBuildShapes() {
  const [shapes, setShapes] = useState(built);
  if (!shapes) void loadShapes();
  useEffect(() => {
    if (shapes) return;
    let live = true;
    void loadShapes().then((ready) => live && setShapes(ready));
    return () => {
      live = false;
    };
  }, [shapes]);
  return shapes;
}

// The shapes, for a prop. The stage only shows its props once the shapes are ready.
export function useShapes() {
  const shapes = useContext(ShapesContext);
  if (!shapes) throw new Error("A prop was shown before the stage's shapes were built");
  return shapes;
}
