// Prints one record for data/bug-commits.ts, read from the commit itself: its subject, date and
// diffstat as git reports them, and an excerpt copied line for line from its diff.
//
//   node scripts/bug-commit.mjs <repo folder> <hash> <file>
//     lists that file's diff with line numbers, to pick the excerpt from
//   node scripts/bug-commit.mjs <repo folder> <hash> <file> 27-44
//     prints the record, with those lines of the diff as the excerpt
//   node scripts/bug-commit.mjs <repo folder> <hash> <file> 6-8,50-61
//     several ranges make several hunks
//
// Paste the record into BUG_COMMITS. The key is the short hash the case study uses.
import { execFileSync } from "node:child_process";

const [repo, hash, file, ranges] = process.argv.slice(2);
if (!repo || !hash || !file) {
  console.error("Usage: node scripts/bug-commit.mjs <repo folder> <hash> <file> [from-to,from-to]");
  process.exit(1);
}

const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" });
const diff = git("show", "--format=", hash, "--", file).replace(/\n$/, "").split("\n");

if (!ranges) {
  diff.forEach((line, i) => console.log(`${String(i + 1).padStart(4)}  ${line}`));
  process.exit(0);
}

const FILES_SHOWN = 5;
const changed = git("show", "--numstat", "--format=", hash)
  .trim()
  .split("\n")
  .map((row) => {
    const [add, del, path] = row.split("\t");
    // git marks a binary file's counts with "-".
    return { path, add: Number(add) || 0, del: Number(del) || 0, binary: add === "-" };
  });
const text = changed.filter((f) => !f.binary).sort((a, b) => b.add + b.del - (a.add + a.del));
const files = text.slice(0, FILES_SHOWN).map(({ path, add, del }) => ({ path, add, del }));

const hunks = ranges.split(",").map((range) => {
  const [from, to] = range.split("-").map(Number);
  const lines = diff.slice(from - 1, to);
  const bad = lines.find((line) => !/^[+\- ]/.test(line) && line !== "");
  if (bad !== undefined) throw new Error(`Line outside a hunk in ${range}: ${bad}`);
  return lines;
});

const record = {
  subject: git("show", "-s", "--format=%s", hash).trim(),
  date: git("show", "-s", "--format=%as", hash).trim(),
  files,
  moreFiles: changed.length - files.length,
  totals: {
    add: changed.reduce((sum, f) => sum + f.add, 0),
    del: changed.reduce((sum, f) => sum + f.del, 0),
    count: changed.length,
  },
  excerpt: { file, hunks },
};

const short = git("rev-parse", "--short=7", hash).trim();
console.log(`  ${JSON.stringify(short)}: ${JSON.stringify(record, null, 2).replace(/\n/g, "\n  ")},`);
