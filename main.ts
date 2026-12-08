// houseplant-review-akun1
// make.fun program/v1 entry: one-line performance review a houseplant
// writes about its caretaker, in the plant's own voice.
//
// The gate: /output/entry.txt must be UTF-8 text of 1..199 characters,
// not only white space. The brief adds: one line, one sentence, the
// plant judging its human, fresh observation, every word earning its
// place. This program validates its own line against all of that
// before writing it, so a bad edit fails loudly instead of silently
// scoring zero.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review. Angle: leaf-misting is cosmetic — it photographs well
// and does almost nothing for the plant — while the roots, the part
// that actually drinks, go thirsty. The plant rates the gap between
// its public image and its soil: five stars online, two in the soil.
// Revised tighter after the first draft: "My human... for his photos
// while my roots sit thirsty in dry soil" spent words the punchline
// did not need; "go thirsty" is shorter and lands harder.
const ENTRY =
  "He mists my leaves for photos while my roots go thirsty — five stars online, two stars in the soil.";

const MAX_CHARS = 199;
const MIN_CHARS = 1;

// Words only the plant would use about itself: the speaker's anatomy
// and its working conditions. A review with none of these is a human
// talking about a plant, not a plant reviewing a human.
const PLANT_MARKERS: readonly string[] = [
  "root",
  "roots",
  "leaf",
  "leaves",
  "soil",
  "stem",
  "fern",
  "photosynthesize",
  "photosynthesis",
  "pot",
  "sunlight",
  "water",
  "thirsty",
  "mists",
  "mist",
  "grow",
  "grown",
  "drought",
  "drainage",
];

// Review language: the line must read as an evaluation of the
// caretaker, not a diary entry or a poem.
const REVIEW_MARKERS: readonly string[] = [
  "stars",
  "star",
  "review",
  "rating",
  "rated",
  "performance",
  "report",
  "two stars",
  "five stars",
];

// The caretaker must be present as the one being judged.
const CARETAKER_MARKERS: readonly string[] = [
  "he ",
  "she ",
  "human",
  "owner",
  "caretaker",
  "his ",
  "her ",
  "they ",
];

function charCount(text: string): number {
  return [...text].length;
}

function byteCount(text: string): number {
  return Buffer.byteLength(text, "utf8");
}

function countSentenceEnds(text: string): number {
  // One sentence: exactly one terminal ., ! or ? and it must be last.
  const matches = text.match(/[.!?]/g);
  return matches === null ? 0 : matches.length;
}

function hasAnyMarker(text: string, markers: readonly string[]): boolean {
  const lower = ` ${text.toLowerCase()} `;
  return markers.some((marker) => lower.includes(marker));
}

function validate(text: string): string[] {
  const problems: string[] = [];

  if (typeof text !== "string") {
    problems.push("entry is not a string");
    return problems;
  }
  if (text.trim().length === 0) {
    problems.push("entry is empty or only white space");
  }
  if (charCount(text) < MIN_CHARS) {
    problems.push(`entry is shorter than ${MIN_CHARS} character`);
  }
  if (charCount(text) > MAX_CHARS) {
    problems.push(`entry is ${charCount(text)} chars, gate allows ${MAX_CHARS}`);
  }
  if (/[\n\r]/.test(text)) {
    problems.push("entry spans more than one line");
  }
  if (text !== text.trim()) {
    problems.push("entry has leading or trailing white space");
  }
  if (/\s{2,}/.test(text)) {
    problems.push("entry contains a run of white space");
  }
  if (countSentenceEnds(text) !== 1) {
    problems.push("entry is not exactly one sentence");
  }
  if (!/[.!?]$/.test(text)) {
    problems.push("entry does not end with sentence punctuation");
  }
  if (!hasAnyMarker(text, PLANT_MARKERS)) {
    problems.push("entry has no plant-voice marker (roots, leaves, soil...)");
  }
  if (!hasAnyMarker(text, REVIEW_MARKERS)) {
    problems.push("entry does not read as a review (no rating language)");
  }
  if (!hasAnyMarker(text, CARETAKER_MARKERS)) {
    problems.push("entry never mentions the caretaker being reviewed");
  }
  if (/https?:\/\//i.test(text)) {
    problems.push("entry contains a URL");
  }
  return problems;
}

function expectInvalid(label: string, text: string): void {
  const problems = validate(text);
  if (problems.length === 0) {
    throw new Error(`self-test failed: "${label}" was accepted but must not be`);
  }
  console.log(`  rejected ${label}: ${problems[0]}`);
}

function expectValid(label: string, text: string): void {
  const problems = validate(text);
  if (problems.length > 0) {
    throw new Error(`self-test failed: "${label}" rejected: ${problems.join("; ")}`);
  }
  console.log(`  accepted ${label}`);
}

function selfTest(): void {
  console.log("self-test:");
  expectInvalid("empty text", "");
  expectInvalid("overlong review", `My roots give him ${"very ".repeat(50)}low stars.`);
  expectInvalid("two lines", "My roots are thirsty.\nHe gets two stars.");
  expectInvalid("two sentences", "My roots are thirsty. He gets two stars.");
  expectInvalid("no plant voice", "He is a bad caretaker and gets two stars.");
  expectInvalid("no review language", "My roots sit thirsty while he takes photos.");
  expectValid("the entry itself", ENTRY);
}

function main(): void {
  selfTest();

  const problems = validate(ENTRY);
  if (problems.length > 0) {
    throw new Error(`entry failed validation: ${problems.join("; ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== ENTRY) {
    throw new Error("read-back of entry.txt does not match ENTRY");
  }

  console.log(`entry: ${ENTRY}`);
  console.log(`chars: ${charCount(ENTRY)} bytes: ${byteCount(ENTRY)}`);
  console.log(`wrote: ${outPath}`);
}

main();
