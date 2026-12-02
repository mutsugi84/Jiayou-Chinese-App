#!/usr/bin/env node
// Tải dữ liệu thứ tự nét cho các chữ Hán của từ vựng HSK 1 từ gói npm hanzi-writer-data (phiên bản cố định).
// Không thêm dependency vào repo: gói được tải bằng `npm pack` vào thư mục tạm của hệ điều hành và đọc bằng zlib.
// Chạy lại được: node scripts/fetch-strokes.mjs
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const PACKAGE = "hanzi-writer-data";
const VERSION = "2.0.1";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const vocabDir = join(root, "content", "zh", "phase2");
const outDir = join(root, "content", "zh", "strokes");
const NOTICE =
  "Dữ liệu nét trích từ hanzi-writer-data 2.0.1 (Make Me a Hanzi, từ phông Arphic) theo Arphic Public License; " +
  "Jiayou chỉ chọn tập chữ HSK 1 và ghi lại JSON gọn, giá trị nét giữ nguyên. Xem LICENSE.md.";

const isHan = (ch) => /\p{Script=Han}/u.test(ch);

async function collectChars() {
  const set = new Set();
  const files = (await readdir(vocabDir)).filter((name) => /^vocab-hsk1-.*\.json$/.test(name)).sort();
  for (const name of files) {
    const data = JSON.parse(await readFile(join(vocabDir, name), "utf8"));
    for (const sense of data.senses ?? []) for (const ch of sense.headword ?? "") if (isHan(ch)) set.add(ch);
  }
  return [...set].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
}

// Bộ đọc tar tối giản (ustar + pax) cho tệp .tgz của npm.
function readTar(buffer) {
  const entries = new Map();
  let offset = 0;
  let paxPath = null;
  while (offset + 512 <= buffer.length) {
    const header = buffer.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) break;
    const field = (start, length) => header.subarray(start, start + length).toString("utf8").replace(/\0.*$/s, "");
    let name = field(0, 100);
    const prefix = field(345, 155);
    if (prefix) name = `${prefix}/${name}`;
    const size = parseInt(field(124, 12).trim() || "0", 8);
    const type = field(156, 1) || "0";
    const body = buffer.subarray(offset + 512, offset + 512 + size);
    offset += 512 + Math.ceil(size / 512) * 512;
    if (type === "x") {
      const match = /\d+ path=([^\n]*)\n/.exec(body.toString("utf8"));
      paxPath = match ? match[1] : null;
      continue;
    }
    if (paxPath) { name = paxPath; paxPath = null; }
    if (type === "0" || type === "\0") entries.set(name.replace(/^package\//, ""), body);
  }
  return entries;
}

const chars = await collectChars();
const temp = await mkdtemp(join(tmpdir(), "jiayou-strokes-"));
try {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const packed = execFileSync(npm, ["pack", `${PACKAGE}@${VERSION}`, "--silent"], { cwd: temp, encoding: "utf8", shell: process.platform === "win32" }).trim().split(/\r?\n/).pop();
  const tarball = await readFile(join(temp, packed));
  const integrity = `sha512-${createHash("sha512").update(tarball).digest("base64")}`;
  const entries = readTar(gunzipSync(tarball));
  const license = entries.get("ARPHICPL.TXT");
  if (!license) throw new Error("Gói không có ARPHICPL.TXT; dừng vì không xác minh được giấy phép.");

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  const present = [];
  const missing = [];
  for (const ch of chars) {
    const body = entries.get(`${ch}.json`);
    if (!body) { missing.push(ch); continue; }
    const data = JSON.parse(body.toString("utf8"));
    if (!Array.isArray(data.strokes) || !Array.isArray(data.medians) || !data.strokes.length || data.strokes.length !== data.medians.length) {
      missing.push(ch);
      continue;
    }
    const out = { char: ch, strokes: data.strokes, medians: data.medians };
    if (data.radStrokes !== undefined) out.radStrokes = data.radStrokes;
    out.notice = NOTICE;
    const hex = ch.codePointAt(0).toString(16);
    await writeFile(join(outDir, `${hex}.json`), `${JSON.stringify(out)}\n`, "utf8");
    present.push(ch);
  }
  const index = {
    version: 1,
    source: {
      package: PACKAGE,
      version: VERSION,
      url: `https://www.npmjs.com/package/${PACKAGE}/v/${VERSION}`,
      repository: "https://github.com/chanind/hanzi-writer-data",
      integrity,
      upstream: "Make Me a Hanzi (https://github.com/skishore/makemeahanzi), trích từ phông Arphic Technology",
      license: "Arphic Public License",
      licenseFile: "ARPHICPL.TXT",
      licenseSha256: createHash("sha256").update(license).digest("hex"),
    },
    chars: present,
    missing,
  };
  await writeFile(join(outDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`, "utf8");
  await writeFile(join(outDir, "ARPHICPL.TXT"), license);
  console.log(`strokes: ${present.length} chữ có dữ liệu, ${missing.length} thiếu${missing.length ? ` (${missing.join("")})` : ""}`);
} finally {
  await rm(temp, { recursive: true, force: true });
}
