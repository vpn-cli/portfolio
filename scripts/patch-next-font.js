// Runs after npm install. next/font/google downloads each font file Google lists and reads the file's
// type from the end of its URL. Stock Next.js 15.5 does that with `.exec(url)[1]`, which throws
// "Cannot read properties of null (reading '1')" when Google sends a URL that doesn't end in .woff2 or
// similar, and the whole build fails in app/layout.tsx. Google does that now and then: it broke a
// Vercel deploy on 2026-12-19. This makes the loader accept such a URL and treat the file as WOFF2,
// which is what Google serves to the browser Next.js says it is.
//
// It changes one line and is safe to run twice. If a Next.js upgrade changes that line, it says so and
// leaves the file alone; check then whether the upgrade already fixed it.
//
//   node scripts/patch-next-font.js [path to loader.js]

const fs = require("fs");
const path = require("path");

const loader =
  process.argv[2] || path.join("node_modules", "next", "dist", "compiled", "@next", "font", "dist", "google", "loader.js");

const STOCK = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const PATCHED =
  "const extMatch = /\\.(woff|woff2|eot|ttf|otf)($|\\?)/.exec(googleFontFileUrl);\n" +
  "            const ext = extMatch ? extMatch[1] : 'woff2';";

if (!fs.existsSync(loader)) {
  console.log(`patch-next-font: ${loader} isn't there, so there is nothing to patch.`);
  process.exit(0);
}

const source = fs.readFileSync(loader, "utf8");
if (source.includes(PATCHED)) {
  console.log("patch-next-font: next/font's Google loader is already patched.");
} else if (source.includes(STOCK)) {
  fs.writeFileSync(loader, source.replace(STOCK, PATCHED));
  console.log("patch-next-font: next/font's Google loader now accepts font URLs without a file type.");
} else {
  console.warn(
    "patch-next-font: the line to patch isn't in next/font's Google loader any more, so it was left alone. " +
      "If builds fail with \"Cannot read properties of null (reading '1')\" in next/font, update this script."
  );
}
