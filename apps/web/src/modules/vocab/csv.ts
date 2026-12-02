/** Nhập/xuất CSV cho bộ thẻ (tương thích Anki). Hàm thuần, không phụ thuộc trình duyệt. */

export const csvLimits = { bytes: 256 * 1024, rows: 500 } as const;

export type ExportRow = {
  hanzi: string; pinyin: string; meaning: string; hanViet?: string; example?: string; note?: string; tags?: string[];
};
export type ImportCard = { hanzi: string; pinyin: string; meaning: string; example?: string; note?: string };
export type ImportResult = { cards: ImportCard[]; issues: { row: number; reason: string }[]; tooBig: boolean };

export const csvHeader = ["hanzi", "pinyin", "meaning", "han_viet", "example", "note", "tags"] as const;

/** Chống "CSV injection": ô bắt đầu bằng = + - @ hoặc tab/CR bị Excel hiểu là công thức. */
function safeCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function quote(value: string, delimiter: string): string {
  const text = safeCell(value);
  return text.includes(delimiter) || /["\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function toCsv(rows: readonly ExportRow[], delimiter: "," | "\t" = ","): string {
  const lines = [csvHeader.join(delimiter)];
  for (const row of rows) {
    lines.push([row.hanzi, row.pinyin, row.meaning, row.hanViet ?? "", row.example ?? "", row.note ?? "", (row.tags ?? []).join(" ")]
      .map((cell) => quote(cell, delimiter)).join(delimiter));
  }
  return "﻿" + lines.join("\r\n") + "\r\n";
}

/** Phân tích CSV theo RFC 4180 (ô có dấu ngoặc kép, dấu phẩy và xuống dòng bên trong ô). */
export function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^﻿/, "");
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') { cell += '"'; index++; } else quoted = false;
      } else cell += char;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === delimiter) { row.push(cell); cell = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index++;
      row.push(cell); cell = "";
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

export function detectDelimiter(text: string): string {
  const firstLine = text.replace(/^﻿/, "").split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", "\t", ";"].map((delimiter) => [delimiter, firstLine.split(delimiter).length - 1] as const);
  return counts.sort((a, b) => b[1] - a[1])[0][1] > 0 ? counts.sort((a, b) => b[1] - a[1])[0][0] : ",";
}

const controlChars = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const clean = (value: string | undefined) => (value ?? "").replace(controlChars, "").replace(/^'(?=[=+\-@\t\r])/, "").trim();
const headerNames = new Set(["hanzi", "chữ hán", "chu han", "front", "mặt trước", "han", "汉字", "汉"]);

/**
 * Kiểm tra từng dòng. Bỏ qua dòng lỗi (kèm lý do), không dừng cả tệp.
 * `existing` là tập khóa "hanzi|pinyin" đã có để không nhân bản thẻ.
 */
export function parseImport(text: string, existing: ReadonlySet<string> = new Set()): ImportResult {
  const empty: ImportResult = { cards: [], issues: [], tooBig: false };
  if (new TextEncoder().encode(text).length > csvLimits.bytes) return { ...empty, tooBig: true };
  const rows = parseCsv(text, detectDelimiter(text));
  if (rows.length > csvLimits.rows + 1) return { ...empty, tooBig: true };
  const result: ImportResult = { cards: [], issues: [], tooBig: false };
  const seen = new Set(existing);
  rows.forEach((cells, index) => {
    const number = index + 1;
    if (index === 0 && headerNames.has(clean(cells[0]).toLowerCase())) return;
    const hanzi = clean(cells[0]);
    const pinyin = clean(cells[1]);
    const meaning = clean(cells[2]);
    const example = clean(cells[4]);
    const note = clean(cells[5]);
    const fail = (reason: string) => result.issues.push({ row: number, reason });
    if (!hanzi || !pinyin || !meaning) return fail("thiếu chữ Hán, pinyin hoặc nghĩa");
    if (!/\p{Script=Han}/u.test(hanzi)) return fail("cột chữ Hán không có chữ Hán");
    if ([...hanzi].length > 40 || pinyin.length > 120 || meaning.length > 200 || example.length > 200 || note.length > 500) return fail("nội dung quá dài");
    const key = hanzi + "|" + pinyin.toLowerCase();
    if (seen.has(key)) return fail("đã có trong bộ");
    seen.add(key);
    result.cards.push({ hanzi, pinyin, meaning, ...(example ? { example } : {}), ...(note ? { note } : {}) });
  });
  return result;
}
