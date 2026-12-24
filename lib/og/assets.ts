// Server only: what the link preview cards (opengraph-image.tsx files) are drawn with.
//
// Fonts: Inter 400 to 700 and Caveat 600, the site's own faces, as Latin TTF subsets from Google Fonts
// (SIL Open Font License 1.1). next/og can't read the WOFF2 files next/font serves. Inter's slashed zero
// (app/fonts/inter-zero.woff) is set into each Inter weight, so a "0" looks as it does on the site.
// Pictures: lib/og/images, made by scripts/og-images.mjs from pictures the site already shows.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const OG = join(process.cwd(), "lib", "og");

export const OG_SIZE = { width: 1200, height: 630 };

export async function ogFonts() {
  const read = (file: string) => readFile(join(OG, "fonts", file));
  const [regular, medium, semibold, bold, hand] = await Promise.all([
    read("Inter-400.ttf"),
    read("Inter-500.ttf"),
    read("Inter-600.ttf"),
    read("Inter-700.ttf"),
    read("Caveat-600.ttf"),
  ]);
  return [
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: semibold, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Caveat", data: hand, weight: 600 as const, style: "normal" as const },
  ];
}

/** A picture from lib/og/images as a data URL, which is how next/og takes local images. */
export async function ogPicture(name: string) {
  const data = await readFile(join(OG, "images", `${name}.jpg`));
  return `data:image/jpeg;base64,${data.toString("base64")}`;
}

// next/og doesn't read oklch(), so the site's colours are here in hex, each worked out from the token
// named beside it. Change the token and this together.
export const WARM = {
  paper: "#f1eadd", // --paper, components/surfaces/paper.css
  ink: "#1d1710", // --text-primary in .warm-scope
  amber: "#f1b12b", // --amber, components/home/home.css
  amberWord: "#c17501", // --role-word for "vipin"
};

// components/projects/project-themes.css
export const PROJECT_THEMES: Record<string, { field: string; ink: string; inkSoft: string; title: string; chip: string; dot: string }> = {
  appforge: { field: "#1c133c", ink: "#f4f4fd", inkSoft: "#c6c4e0", title: "#c0a2ff", chip: "#2e2455", dot: "#a997ff" },
  sockets: { field: "#fade5c", ink: "#1a150b", inkSoft: "#473c24", title: "#ce110d", chip: "#e5c750", dot: "#db2d27" },
  "stream-mart": { field: "#051c30", ink: "#eef4fa", inkSoft: "#b2c3d4", title: "#4be3eb", chip: "#112f49", dot: "#43d5dc" },
  woodnote: { field: "#391f0e", ink: "#faf4ec", inkSoft: "#decab6", title: "#f0b782", chip: "#54331e", dot: "#e79f62" },
  // punkrose on its deep tone ([data-tone="deep"]), as on its card and its covers
  punkrose: { field: "#370c19", ink: "#ffe9f2", inkSoft: "#ecc4d4", title: "#ffb8d7", chip: "#581f2f", dot: "#ffb8d7" },
};

// components/typing/typing.css
export const TYPING = {
  field: "#f67656", // --tt-field
  beat: "#50c587", // .tt[data-beat] --tt-field
  ink: "#270d08", // --tt-ink
  paper: "#fbf7ef", // --tt-paper
  tone: "rgba(39, 13, 8, 0.14)", // --tt-tone
};
