import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  checkPhase1Catalog, phase1CatalogSchema, phase1DictionarySchema,
} from "../packages/content-schema/src/phase1-content.ts";

const directory = new URL("../content/zh/phase1/", import.meta.url);

async function readJson(name, schema) {
  const raw = await readFile(new URL(name, directory), "utf8");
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

try {
  const catalog = await readJson("catalog.json", phase1CatalogSchema);
  const dictionary = await readJson("dictionary.json", phase1DictionarySchema);
  const issues = checkPhase1Catalog(catalog, dictionary, process.argv.slice(2).includes("--draft"));
  for (const { id, audio } of catalog.lessons) {
    if (audio.status === "missing") {
      console.log(`${id}: audio missing (explicit flag)`);
      continue;
    }
    try {
      const file = await readFile(new URL("audio/" + audio.file, directory));
      if (createHash("sha256").update(file).digest("hex") !== audio.sha256) issues.push(`${id}: audio hash mismatch`);
      if (waveDuration(file) !== audio.durationMs) issues.push(`${id}: PCM WAV or duration mismatch`);
    } catch (error) {
      issues.push(`${id}: audio file unreadable (${error.code ?? "unknown"})`);
    }
  }
  for (const issue of issues) console.error(issue);
  process.exitCode = issues.length ? 1 : 0;
  if (!issues.length) console.log(`Content checks passed for ${catalog.lessons.length} lessons.`);
} catch (error) {
  console.error("Phase 1 content gate: " + error.message);
  process.exitCode = 1;
}
