// What the speech bubble needs to behave like glass: a lens map for its rim, and the brightness of
// whatever is behind it.

// How far in from the edge the rim bends the background, and by how much at the very edge.
const RIM = 24;
export const BEND = 30;

// Only Chromium runs an SVG filter on a backdrop; elsewhere the bubble is plain frosted glass.
export function canBendBackdrop() {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
  return Boolean(brands?.some(({ brand }) => brand === "Chromium"));
}

// A displacement map of a rounded rectangle: grey in the middle, and towards the rim red and green
// say how far inwards to look, which is how a thick rounded edge refracts.
export function lensMap(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const fromX = x + 0.5 - width / 2;
      const fromY = y + 0.5 - height / 2;
      const cornerX = Math.abs(fromX) - (width / 2 - radius);
      const cornerY = Math.abs(fromY) - (height / 2 - radius);
      let outX = 0;
      let outY = 0;
      let depth: number;
      if (cornerX > 0 && cornerY > 0) {
        const length = Math.hypot(cornerX, cornerY);
        depth = radius - length;
        outX = cornerX / length;
        outY = cornerY / length;
      } else if (cornerX > cornerY) {
        depth = radius - cornerX;
        outX = 1;
      } else {
        depth = radius - cornerY;
        outY = 1;
      }
      const bend = Math.min(1, Math.max(0, 1 - depth / RIM)) ** 2.4;
      const at = (y * width + x) * 4;
      image.data[at] = 128 - Math.sign(fromX) * outX * bend * 127;
      image.data[at + 1] = 128 - Math.sign(fromY) * outY * bend * 127;
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

let probe: CanvasRenderingContext2D | null = null;

function lumaOf(paint: (context: CanvasRenderingContext2D) => void) {
  probe ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  if (!probe) return null;
  probe.clearRect(0, 0, 1, 1);
  try {
    paint(probe);
    const [red, green, blue, alpha] = probe.getImageData(0, 0, 1, 1).data;
    return alpha < 128 ? null : (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  } catch {
    // A picture from another site locks the canvas for good, so the next look starts with a new one.
    probe = null;
    return null;
  }
}

function lumaAt(x: number, y: number, skip: Element) {
  for (const element of document.elementsFromPoint(x, y)) {
    if (skip.contains(element)) continue;
    let luma: number | null = null;
    if (element instanceof HTMLImageElement || element instanceof HTMLVideoElement) {
      const box = element.getBoundingClientRect();
      const width = element instanceof HTMLImageElement ? element.naturalWidth : element.videoWidth;
      const height = element instanceof HTMLImageElement ? element.naturalHeight : element.videoHeight;
      if (width && height) {
        const left = ((x - box.left) / box.width) * width - 12;
        const top = ((y - box.top) / box.height) * height - 12;
        luma = lumaOf((context) => context.drawImage(element, left, top, 24, 24, 0, 0, 1, 1));
      }
    } else {
      const { backgroundColor } = getComputedStyle(element);
      luma = lumaOf((context) => {
        context.fillStyle = backgroundColor;
        context.fillRect(0, 0, 1, 1);
      });
    }
    if (luma !== null) return luma;
  }
  return null;
}

// Average brightness behind a box, 0 to 1, from a grid of twelve points.
export function brightnessBehind(box: DOMRect, skip: Element) {
  const seen: number[] = [];
  for (const row of [0.15, 0.5, 0.85]) {
    for (const column of [0.08, 0.36, 0.64, 0.92]) {
      const luma = lumaAt(box.left + box.width * column, box.top + box.height * row, skip);
      if (luma !== null) seen.push(luma);
    }
  }
  return seen.length ? seen.reduce((sum, luma) => sum + luma, 0) / seen.length : null;
}
