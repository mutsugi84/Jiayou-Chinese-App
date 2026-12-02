export type Token = { text: string; senseId?: string };

/**
 * Tách câu tiếng Trung thành các mảnh, gắn `senseId` cho từ có trong từ vựng (khớp dài nhất trước).
 * Tiếng Trung không có dấu cách giữa từ, nên không thể tách bằng khoảng trắng.
 * Ghép lại `text` của mọi token luôn bằng đúng câu gốc.
 */
export function tokenize(sentence: string, entries: readonly { headword: string; senseId: string }[]): Token[] {
  const byHeadword = new Map<string, string>();
  let longest = 1;
  for (const entry of entries) {
    if (!byHeadword.has(entry.headword)) byHeadword.set(entry.headword, entry.senseId);
    longest = Math.max(longest, [...entry.headword].length);
  }
  const chars = [...sentence];
  const tokens: Token[] = [];
  let plain = "";
  const flush = () => { if (plain) { tokens.push({ text: plain }); plain = ""; } };
  for (let index = 0; index < chars.length;) {
    let matched = 0;
    let senseId: string | undefined;
    for (let length = Math.min(longest, chars.length - index); length >= 1; length--) {
      const candidate = chars.slice(index, index + length).join("");
      const found = byHeadword.get(candidate);
      if (found && /\p{Script=Han}/u.test(candidate)) { matched = length; senseId = found; break; }
    }
    if (matched) {
      flush();
      tokens.push({ text: chars.slice(index, index + matched).join(""), senseId });
      index += matched;
    } else {
      plain += chars[index++];
    }
  }
  flush();
  return tokens;
}

/** Thay từ khóa bằng chỗ trống để làm thẻ điền từ (cloze). Trả null nếu câu không chứa từ khóa. */
export function clozeSentence(sentence: string, headword: string): { before: string; after: string } | null {
  const index = sentence.indexOf(headword);
  if (index < 0) return null;
  return { before: sentence.slice(0, index), after: sentence.slice(index + headword.length) };
}
