import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  checkPhase1Catalog, phase1CatalogSchema, phase1DictionarySchema,
} from "../packages/content-schema/src/phase1-content.ts";
import {
  checkPhase2Vocab, phase2VocabSchema,
} from "../packages/content-schema/src/phase2-content.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const phase1Dir = join(__dirname, "..", "content", "zh", "phase1");
const phase2Dir = join(__dirname, "..", "content", "zh", "phase2");

async function readJson(name, schema, dir) {
  const raw = await readFile(join(dir, name), "utf8");
  return schema.parse(JSON.parse(raw));
}

function waveDuration(buffer) {
  if (buffer.length < 12 || buffer.toString("ascii", 0, 4) !== "RIFF" ||
      buffer.toString("ascii", 8, 12) !== "WAVE" ||
      buffer.readUInt32LE(4) + 8 !== buffer.length) return null;
  let bytesPerSecond = 0;
  let dataSize = 0;
  for (let offset = 12; offset + 8 <= buffer.length;) {
    const name = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (start + size > buffer.length) return null;
    if (name === "fmt " && size >= 16 && buffer.readUInt16LE(start) === 1) {
      bytesPerSecond = buffer.readUInt32LE(start + 8);
    }
    if (name === "data") dataSize = size;
    offset = start + size + (size % 2);
  }
  return bytesPerSecond && dataSize ? Math.round(dataSize / bytesPerSecond * 1000) : null;
}

async function checkPhase1() {
  const catalog = await readJson("catalog.json", phase1CatalogSchema, phase1Dir);
  const dictionary = await readJson("dictionary.json", phase1DictionarySchema, phase1Dir);
  const issues = checkPhase1Catalog(catalog, dictionary, process.argv.slice(2).includes("--draft"));
  for (const { id, audio } of catalog.lessons) {
    if (audio.status === "missing") {
      console.log(`${id}: audio missing (explicit flag)`);
      continue;
    }
    try {
      const file = await readFile(join(phase1Dir, "audio", audio.file));
      if (createHash("sha256").update(file).digest("hex") !== audio.sha256) issues.push(`${id}: audio hash mismatch`);
      if (waveDuration(file) !== audio.durationMs) issues.push(`${id}: PCM WAV or duration mismatch`);
    } catch (error) {
      issues.push(`${id}: audio file unreadable (${error.code ?? "unknown"})`);
    }
  }
  return { issues, label: "Phase 1" };
}

async function checkPhase2() {
  const entries = await readdir(phase2Dir, { withFileTypes: true });
  const files = entries
    .filter(e => e.isFile() && e.name.startsWith("vocab-hsk1-") && e.name.endsWith(".json"))
    .map(e => e.name)
    .sort();
  
  if (files.length === 0) return { issues: [], label: "Phase 2" };
  
  const allIssues = [];
  const allowedHan = new Set();
  
  for (const file of files) {
    const vocab = await readJson(file, phase2VocabSchema, phase2Dir);
    
    for (const sense of vocab.senses) {
      for (const char of sense.headword.match(/\p{Script=Han}/gu) ?? []) allowedHan.add(char);
    }
  }
  
  for (const file of files) {
    const vocab = await readJson(file, phase2VocabSchema, phase2Dir);
    const issues = checkPhase2Vocab(vocab, allowedHan);
    allIssues.push(...issues.map(i => `${file}: ${i}`));
    
    for (const sense of vocab.senses) {
      if (sense.audio.normal.status === "available") {
        try {
          const file = await readFile(join(phase2Dir, "audio", sense.audio.normal.file));
          if (createHash("sha256").update(file).digest("hex") !== sense.audio.normal.sha256) {
            allIssues.push(`${file}:${sense.senseId}: audio hash mismatch`);
          }
        } catch (error) {
          allIssues.push(`${file}:${sense.senseId}: audio file unreadable (${error.code ?? "unknown"})`);
        }
      }
      if (sense.audio.slow?.status === "available") {
        try {
          const file = await readFile(join(phase2Dir, "audio", sense.audio.slow.file));
          if (createHash("sha256").update(file).digest("hex") !== sense.audio.slow.sha256) {
            allIssues.push(`${file}:${sense.senseId}: slow audio hash mismatch`);
          }
        } catch (error) {
          allIssues.push(`${file}:${sense.senseId}: slow audio file unreadable (${error.code ?? "unknown"})`);
        }
      }
    }
  }
  return { issues: allIssues, label: "Phase 2" };
}

try {
  const [p1, p2] = await Promise.all([checkPhase1(), checkPhase2()]);
  const allIssues = [...p1.issues, ...p2.issues];
  for (const issue of allIssues) console.error(issue);
  process.exitCode = allIssues.length ? 1 : 0;
  if (!allIssues.length) console.log(`Content checks passed: ${p1.label} + ${p2.label}.`);
} catch (error) {
  console.error("Content gate: " + error.message);
  process.exitCode = 1;
}