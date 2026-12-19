import "./workerWindow";
import { buildFigure } from "./miniVipinModel";
import { pack } from "./pack";
import { buildProps } from "./shapes";
import type { Part } from "./startShapes";

// Builds part of the stage's shapes away from the page, which stays free to play the intro meanwhile.
onmessage = ({ data: part }: MessageEvent<Part>) => {
  const transfer = new Set<ArrayBuffer>();
  const shapes = pack(part === "figure" ? { figure: buildFigure() } : buildProps(), transfer);
  postMessage(shapes, { transfer: [...transfer] });
};
