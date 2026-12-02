import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { splitSyllable } from "./phase2-content.ts";
import { soundsSchema, type Sounds } from "./phase2-sounds.ts";

type Context = {
  root: string;
  allowedHan: Set<string>;
  pinyinOf: (hanzi: string) => string[];
  senseIds: Set<string>;
};

const INITIALS = ["b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "zh", "ch", "sh", "r", "z", "c", "s"];

/** Cho phép thanh nhẹ (5) do người viết đánh dấu, và biến điệu 3+3. Phần còn lại phải khớp từ điển. */
function pinyinProblem(hanzi: string, written: string, pinyinOf: Context["pinyinOf"]): string | null {
  const expected = pinyinOf(hanzi).map(splitSyllable);
  const given = written.normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean).map(splitSyllable);
  if (expected.length !== given.length) return `pinyin "${written}" có ${given.length} âm tiết nhưng "${hanzi}" có ${expected.length}`;
  for (let i = 0; i < expected.length; i++) {
    if (expected[i].base !== given[i].base) return `pinyin "${written}" sai âm tiết ${i + 1} (cần "${expected[i].base}")`;
    if (expected[i].tone === given[i].tone || given[i].tone === 5) continue;
    const sandhi = expected[i].tone === 3 && given[i].tone === 2 && expected[i + 1]?.tone === 3;
    if (!sandhi) return `pinyin "${written}" sai thanh âm tiết ${i + 1} (cần thanh ${expected[i].tone})`;
  }
  return null;
}

const duplicates = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);

export default async function checkSounds(ctx: Context): Promise<string[]> {
  const issues: string[] = [];
  let raw: string;
  try {
    raw = await readFile(join(ctx.root, "content", "zh", "phase2", "sounds.json"), "utf8");
  } catch {
    return ["thiếu content/zh/phase2/sounds.json"];
  }
  const parsed = soundsSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    return parsed.error.issues.slice(0, 20).map((issue) => `schema: ${issue.path.join(".")}: ${issue.message}`);
  }
  const data: Sounds = parsed.data;

  const dup = (name: string, ids: string[]) => { for (const id of duplicates(ids)) issues.push(`${name}: id trùng "${id}"`); };
  dup("initials", data.initials.map((x) => x.id));
  dup("finals", data.finals.map((x) => x.id));
  dup("tones", data.tones.map((x) => x.id));
  dup("confusablePairs", data.confusablePairs.map((x) => x.id));
  dup("tonePairs", data.tonePairs.map((x) => x.id));
  dup("drills", data.drills.map((x) => x.id));
  dup("sandhiNotes", data.sandhiNotes.map((x) => x.id));

  const initialIds = new Set(data.initials.map((x) => x.id));
  for (const id of INITIALS) if (!initialIds.has(id)) issues.push(`initials: thiếu thanh mẫu "${id}"`);
  if (data.tones.map((x) => x.number).sort().join("") !== "12345") issues.push("tones: cần đủ thanh 1 đến 5");

  const expectedPairs = new Set<string>();
  for (let a = 1; a <= 4; a++) for (let b = 1; b <= 5; b++) expectedPairs.add(`${a}-${b}`);
  for (const pair of data.tonePairs) {
    if (!expectedPairs.has(pair.id) || pair.id !== pair.tones.join("-")) issues.push(`tonePairs: id "${pair.id}" không khớp tones`);
    expectedPairs.delete(pair.id);
  }
  for (const missing of expectedPairs) issues.push(`tonePairs: thiếu tổ hợp ${missing}`);

  // Pinyin khớp chữ, chữ nằm trong tập cho phép.
  const checkExample = (where: string, hanzi: string, pinyin: string) => {
    for (const char of hanzi.match(/\p{Script=Han}/gu) ?? []) {
      if (!ctx.allowedHan.has(char)) issues.push(`${where}: chữ "${char}" ngoài tập cho phép`);
    }
    const problem = pinyinProblem(hanzi, pinyin, ctx.pinyinOf);
    if (problem) issues.push(`${where}: ${problem}`);
  };
  for (const x of data.initials) x.examples.forEach((e) => checkExample(`initial ${x.id}`, e.hanzi, e.pinyin));
  for (const x of data.finals) x.examples.forEach((e) => checkExample(`final ${x.id}`, e.hanzi, e.pinyin));
  for (const x of data.tones) {
    x.examples.forEach((e) => checkExample(`tone ${x.id}`, e.hanzi, e.pinyin));
    x.examples.forEach((e) => {
      const first = e.pinyin.split(" ")[0] ?? "";
      const tone = x.number === 5 ? splitSyllable(e.pinyin.split(" ").at(-1) ?? "").tone : splitSyllable(first).tone;
      if (tone !== x.number) issues.push(`tone ${x.id}: ví dụ "${e.hanzi}" không mang thanh ${x.number}`);
    });
  }
  for (const x of data.tonePairs) {
    checkExample(`tonePair ${x.id}`, x.example.hanzi, x.example.pinyin);
    const syllables = x.example.pinyin.split(" ").map((s) => splitSyllable(s).tone);
    const written = syllables.join("-");
    // Với 3-3 biến điệu, thanh viết có thể là 2-3.
    if (written !== x.id && !(x.id === "3-3" && written === "2-3")) issues.push(`tonePair ${x.id}: ví dụ "${x.example.pinyin}" có thanh ${written}`);
  }
  for (const x of data.sandhiNotes) x.examples.forEach((e) => checkExample(`sandhi ${x.id}`, e.hanzi, e.pinyin));
  for (const x of data.confusablePairs) {
    for (const item of x.items) {
      if (item.hanzi) checkExample(`confusable ${x.id}`, item.hanzi, item.pinyin);
    }
  }

  // Bài luyện: đáp án khớp chữ, đáp án thuộc danh sách lựa chọn.
  for (const x of data.drills) {
    const answer = x.choices.find((c) => c.id === x.answerId);
    if (!answer) { issues.push(`drill ${x.id}: answerId không thuộc choices`); continue; }
    if (new Set(x.choices.map((c) => c.id)).size !== x.choices.length) issues.push(`drill ${x.id}: choices trùng id`);
    if (new Set(x.choices.map((c) => c.label)).size !== x.choices.length) issues.push(`drill ${x.id}: choices trùng nhãn`);
    checkExample(`drill ${x.id}`, x.hanzi, answer.label);
    if (!x.prompt.includes(x.hanzi)) issues.push(`drill ${x.id}: prompt cần nêu chữ "${x.hanzi}"`);
    // Các lựa chọn sai không được khớp chữ (chỉ có một đáp án đúng).
    for (const choice of x.choices) {
      if (choice.id !== x.answerId && !pinyinProblem(x.hanzi, choice.label, ctx.pinyinOf)) issues.push(`drill ${x.id}: lựa chọn "${choice.label}" cũng đúng`);
    }
  }
  if (data.drills.filter((d) => d.kind === "minimal-pair").length < 4) issues.push("drills: cần ít nhất 4 bài minimal-pair");
  if (data.drills.filter((d) => d.kind === "tone-pick").length < 4) issues.push("drills: cần ít nhất 4 bài tone-pick");

  // Sư phạm: không dạy âm bồi, không nói "giống hệt" (trừ khi phủ định), không chấm điểm.
  const prose: Array<[string, string]> = [];
  for (const x of data.initials) prose.push([`initial ${x.id}`, [x.descriptionVi, x.vietnameseNoteVi ?? ""].join(" ")]);
  for (const x of data.finals) prose.push([`final ${x.id}`, [x.descriptionVi, x.vietnameseNoteVi ?? "", x.commonErrorVi ?? ""].join(" ")]);
  for (const x of data.tones) prose.push([`tone ${x.id}`, [x.pitchContourVi, x.tipsVi, x.vietnameseNoteVi].join(" ")]);
  for (const x of data.confusablePairs) prose.push([`confusable ${x.id}`, x.tipVi]);
  for (const x of data.drills) prose.push([`drill ${x.id}`, [x.prompt, x.explanationVi].join(" ")]);
  for (const [where, body] of prose) {
    if (/âm bồi|phiên âm bồi/i.test(body)) issues.push(`${where}: nhắc "âm bồi"`);
    if (/(?<!không )(?<!KHÔNG )(?<!chẳng )giống hệt|y hệt|giống y/i.test(body)) issues.push(`${where}: nói "giống hệt" mà không phủ định`);
    if (/điểm số|chấm điểm|\d+\s*\/\s*100/i.test(body)) issues.push(`${where}: có chấm điểm`);
  }
  for (const x of data.initials) {
    if (x.vietnameseNoteVi && !/không|chưa|khác|gần/i.test(x.vietnameseNoteVi)) issues.push(`initial ${x.id}: ghi chú tiếng Việt cần cảnh báo khác biệt`);
  }

  // Sơ đồ SVG.
  const diagrams = new Map<string, string>();
  for (const x of [...data.initials, ...data.finals]) if (x.diagram) diagrams.set(x.diagram.file, x.diagram.altVi);
  for (const file of diagrams.keys()) {
    const path = join(ctx.root, "apps", "web", "public", "img", "sounds", file);
    try {
      const size = (await stat(path)).size;
      if (size > 3072) issues.push(`diagram ${file}: ${size} byte vượt 3 KB`);
      const svg = await readFile(path, "utf8");
      if (!/<title>[^<]+<\/title>/.test(svg)) issues.push(`diagram ${file}: thiếu <title>`);
      if (!/viewBox="0 0 200 140"/.test(svg)) issues.push(`diagram ${file}: viewBox cần là 0 0 200 140`);
    } catch {
      issues.push(`diagram ${file}: không tìm thấy tệp`);
    }
  }
  return issues;
}
