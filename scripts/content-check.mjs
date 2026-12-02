import { createHash } from "node:crypto";
import { pinyin } from "pinyin-pro";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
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
  
  // Kiểm toàn bộ gói một lần để bắt câu trùng và khuôn câu lặp giữa các tệp.
  const merged = { version: 2, sources: [], senses: [] };
  const loaded = [];
  for (const file of files) {
    const vocab = await readJson(file, phase2VocabSchema, phase2Dir);
    loaded.push([file, vocab]);
    merged.sources.push(...vocab.sources);
    merged.senses.push(...vocab.senses);
  }
  const pinyinOf = (text) => pinyin(text, { toneType: "symbol", type: "array", nonZh: "removed" });
  allIssues.push(...checkPhase2Vocab({ ...merged, sources: [...new Map(merged.sources.map((item) => [item.id, item])).values()] }, allowedHan, pinyinOf).map((item) => `Phase 2: ${item}`));

  for (const [file, vocab] of loaded) {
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
  // Plug-in theo loại nội dung: packages/content-schema/src/phase2-check-<loại>.ts, export default hàm
  // ({ root, allowedHan, senseIds, pinyinOf }) => string[]. Mỗi loại nội dung tự đăng ký, không sửa tệp này.
  const schemaDir = join(__dirname, "..", "packages", "content-schema", "src");
  const plugins = (await readdir(schemaDir)).filter((name) => /^phase2-check-[a-z0-9-]+\.ts$/.test(name)).sort();
  const context = {
    root: join(__dirname, ".."), allowedHan, pinyinOf,
    senseIds: new Set(merged.senses.map((sense) => sense.senseId)),
  };
  for (const name of plugins) {
    const label = name.replace(/^phase2-check-|\.ts$/g, "");
    try {
      const plugin = await import(pathToFileURL(join(schemaDir, name)).href);
      const found = await plugin.default(context);
      allIssues.push(...found.map((item) => `${label}: ${item}`));
    } catch (error) {
      allIssues.push(`${label}: plug-in kiểm tra lỗi (${error instanceof Error ? error.message : String(error)})`);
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