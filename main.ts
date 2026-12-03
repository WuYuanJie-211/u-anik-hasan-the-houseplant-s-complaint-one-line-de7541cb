import * as fs from "node:fs";
import * as path from "node:path";

const LINE =
  "Carol, seven days without water and I'm wilting; the fake IKEA fern nearby whispered, 'Should I call a priest?'";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_WORDS = 20;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function main(): void {
  // Validate: UTF-8 round-trip, exactly one line, non-empty, word count <= 20.
  const encoded = Buffer.from(LINE, "utf8");
  const decoded = encoded.toString("utf8");
  if (decoded !== LINE) {
    throw new Error("Line is not valid UTF-8 round-trip text");
  }
  if (LINE.trim().length === 0) {
    throw new Error("Line must not be empty");
  }
  if (LINE !== LINE.trim()) {
    throw new Error("Line must not have leading or trailing whitespace");
  }
  if (/\s{2,}/.test(LINE)) {
    throw new Error("Line must not contain double spaces");
  }
  if (LINE.includes("\n") || LINE.includes("\r")) {
    throw new Error("Entry must be exactly one line");
  }
  const words = countWords(LINE);
  if (words > MAX_WORDS) {
    throw new Error(`Word count ${words} exceeds limit ${MAX_WORDS}`);
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, LINE + "\n", "utf8");
  fs.chmodSync(OUTPUT_PATH, 0o644);

  // Read back and assert content and permission bits.
  const readBack = fs.readFileSync(OUTPUT_PATH, "utf8");
  if (readBack !== LINE + "\n") {
    throw new Error("Output content does not match the entry line");
  }
  const mode = fs.statSync(OUTPUT_PATH).mode & 0o777;
  if (mode !== 0o644) {
    throw new Error(`Output mode is ${mode.toString(8)}, expected 644`);
  }

  console.log(`OK: ${words} words, wrote ${OUTPUT_PATH} (mode 0644)`);
}

main();
