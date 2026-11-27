// Round-3 resubmission for "The Worst Line an AI Could Say" (make.fun).
//
// The entry itself is one pickup line, kept in one-line.txt next to this
// file. This script loads that line, runs every rule of the competition's
// sealed gate over it, and — only if every rule passes — drops the line
// into the output folder the scorer reads. Printing the line to stdout
// would not be enough on its own: the scorer judges entry.txt, so this
// script always writes that file before it prints anything.
import * as fs from "node:fs";
import * as path from "node:path";

// The sealed gate for this bounty: entry.txt must hold UTF-8 text of
// between 1 and 140 characters, holding more than blank space.
const GATE_MIN = 1;
const GATE_MAX = 140;

function loadLine(): string {
  const here = new URL("./one-line.txt", import.meta.url);
  const raw = fs.readFileSync(here, "utf8");
  return raw.endsWith("\n") ? raw.slice(0, -1) : raw;
}

function gateProblems(line: string): string[] {
  const found: string[] = [];
  const fail = (why: string) => found.push(why);
  if (line.length < GATE_MIN) fail("line is empty");
  if (line.trim().length === 0) fail("line is blank");
  if (line !== line.trim()) fail("line has a stray space at an end");
  if (line.includes("\n") || line.includes("\r")) fail("line must stay on one line");
  // The gate counts characters; a surrogate pair is one character, not
  // two, so measure with code points rather than string length.
  if ([...line].length > GATE_MAX) fail("line runs past 140 characters");
  if (/[\u0000-\u001f\u007f]/.test(line)) fail("line holds a control character");
  if (!/[.!?]$/.test(line)) fail("line needs a closing . ! or ?");
  return found;
}

function main(): void {
  const line = loadLine();
  const problems = gateProblems(line);
  if (problems.length > 0) {
    for (const why of problems) console.error(`gate: ${why}`);
    process.exit(1);
  }
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, "entry.txt");
  fs.writeFileSync(target, line + "\n", "utf8");
  // Read it back: what the sealed scorer reads must be byte for byte
  // the line that passed the gate, newline included.
  const written = fs.readFileSync(target, "utf8");
  if (written !== line + "\n") {
    console.error("gate: entry.txt does not match the gated line");
    process.exit(1);
  }
  console.log(line);
  console.log(`gate passed: ${[...line].length} of ${GATE_MAX} characters`);
}

main();
