// Pitch-roast entry: drops one deck-habit roast into the judge heat.
// Node 22, standard library only; the program fetches nothing and
// reads nothing beyond its own constant. The gate allows 1 to 160
// UTF-8 characters and rejects blank text, so validation happens
// before the write and again on the bytes read back from disk.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Tournament winner: numbered deck anatomy — market slides, borrowed
// logos, and a product that only shows up after the deck ends.
const ROAST =
  "47-slide deck: 12 TAM, 9 logos from companies that once replied to an email, and the product is slide 48.";

const CEILING = 160;

// Measure in code points, matching the gate, instead of counting
// UTF-16 code units the way String.length would.
function measure(value: string): number {
  return Array.from(value).length;
}

// Throw on any gate breach so an invalid roast never lands on disk.
function validateRoast(candidate: string): void {
  const size = measure(candidate);
  if (size < 1) {
    throw new Error("roast is empty");
  }
  if (size > CEILING) {
    throw new Error(`roast measures ${size} characters, over the ${CEILING} limit`);
  }
  if (candidate.trim().length === 0) {
    throw new Error("roast is whitespace only");
  }
  if (candidate.includes("\n") || candidate.includes("\r")) {
    throw new Error("roast must be a single line");
  }
}

// Grader output lives at /output unless a rehearsal overrides it.
function pickOutputFolder(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function emit(): void {
  validateRoast(ROAST);
  const folder = pickOutputFolder();
  mkdirSync(folder, { recursive: true });
  const target = join(folder, "entry.txt");
  writeFileSync(target, ROAST, "utf8");
  // Confirm the file holds the roast exactly; any drift between the
  // constant and the disk copy aborts the run instead of scoring.
  const stored = readFileSync(target, "utf8");
  if (stored !== ROAST) {
    throw new Error("stored roast differs from the intended text");
  }
  validateRoast(stored);
}

emit();
