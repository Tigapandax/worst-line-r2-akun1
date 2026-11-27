// worst-line-r2 — "The Worst Line an AI Could Say" (make.fun, program/v1).
// Reads the single pickup line from one-line.txt, checks it against the
// competition gate (UTF-8 text, 1-140 characters, exactly one line, not
// blank, ends with terminal punctuation), then writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt so the sealed scorer can judge it.
// Stdout alone is never enough: without entry.txt the entry scores Valid 0.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 140;
const rawText = readFileSync(new URL("./one-line.txt", import.meta.url), "utf8");
const line = rawText.replace(/\n$/, "");

const problems: string[] = [];
if (line.includes("\r")) problems.push("entry must not contain carriage returns");
if (line.includes("\n")) problems.push("entry must be exactly one line");
if (line.length === 0) problems.push("entry is empty");
if (line.trim().length === 0) problems.push("entry must not be only whitespace");
if (line !== line.trim()) problems.push("entry must not have leading or trailing whitespace");
// The gate counts characters, not UTF-16 code units: count code points too,
// so a line full of astral-plane characters cannot slip past the cap.
const codePoints = [...line].length;
if (codePoints > MAX_CHARS) problems.push(`entry is ${codePoints}/${MAX_CHARS} characters (code points)`);
if (line.length > MAX_CHARS) problems.push(`entry is ${line.length}/${MAX_CHARS} characters`);
if (/[\u0000-\u001f\u007f]/.test(line)) problems.push("entry must not contain control characters");
if (!/[.!?]$/.test(line)) problems.push("entry must end with terminal punctuation");

if (problems.length > 0) {
  for (const problem of problems) console.error(`FAIL: ${problem}`);
  process.exit(1);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), `${line}\n`);

console.log(line);
console.log(`OK: ${line.length}/${MAX_CHARS} characters, single line.`);
