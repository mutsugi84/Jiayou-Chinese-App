/** Logic chấm bài ngữ pháp: hàm thuần, không phụ thuộc giao diện. */

/** Chuẩn hóa để so khớp: bỏ khoảng trắng và dấu câu (cả toàn góc), chuẩn Unicode, chữ thường. */
export function normalizeAnswer(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

export type Verdict = "correct" | "retry";

/** Chọn đáp án: đúng khi tập đã chọn đúng bằng tập đáp án (nhiều đáp án đúng đều được tính). */
export function gradeChoose(selected: readonly string[], answerIds: readonly string[]): Verdict {
  const chosen = new Set(selected);
  const answers = new Set(answerIds);
  if (chosen.size === 0 || chosen.size !== answers.size) return "retry";
  for (const id of chosen) if (!answers.has(id)) return "retry";
  return "correct";
}

/** Sắp xếp: nối các mảnh đã đặt và so với mọi thứ tự hợp lệ trong `accepted`. */
export function gradeReorder(placed: readonly string[], accepted: readonly string[]): Verdict {
  const joined = normalizeAnswer(placed.join(""));
  return joined !== "" && accepted.some((item) => normalizeAnswer(item) === joined) ? "correct" : "retry";
}

/** Sửa câu: so khớp sau khi chuẩn hóa dấu câu và khoảng trắng. */
export function gradeFix(typed: string, accepted: readonly string[]): Verdict {
  const value = normalizeAnswer(typed);
  return value !== "" && accepted.some((item) => normalizeAnswer(item) === value) ? "correct" : "retry";
}

/**
 * Enter chỉ được gửi bài khi KHÔNG đang chọn ứng viên của bộ gõ (IME).
 * keyCode 229 là mã Enter bị bộ gõ chiếm trên một số trình duyệt.
 */
export function shouldSubmitOnEnter(event: { key: string; isComposing?: boolean; keyCode?: number }): boolean {
  return event.key === "Enter" && event.isComposing !== true && event.keyCode !== 229;
}

/** Xáo trộn có tính xác định (không dùng ngẫu nhiên để tránh lệch giữa máy chủ và trình duyệt), đảm bảo khác mọi đáp án đúng. */
export function scrambleTokens(tokens: readonly string[], accepted: readonly string[]): string[] {
  const isAccepted = (list: readonly string[]) => gradeReorder(list, accepted) === "correct";
  const out = [...tokens];
  if (out.length < 2) return out;
  for (let shift = 1; shift < out.length; shift++) {
    const candidate = [...out.slice(shift), ...out.slice(0, shift)];
    if (!isAccepted(candidate)) return candidate;
  }
  return out.reverse();
}

const stripMarks = (value: string) => value.normalize("NFD").replace(/\p{M}+/gu, "").replace(/đ/g, "d").toLowerCase();

export interface SearchablePoint {
  id: string;
  title: string;
  pattern: string;
  function: string;
  examples: readonly { hanzi: string }[];
}

/** Lọc theo từ khóa: tiêu đề và khuôn câu (không phân biệt dấu tiếng Việt), hoặc chữ Hán trong khuôn/ví dụ. */
export function filterPoints<T extends SearchablePoint>(points: readonly T[], query: string): T[] {
  const trimmed = query.trim();
  if (!trimmed) return [...points];
  const plain = stripMarks(trimmed);
  const han = trimmed.match(/\p{Script=Han}/gu);
  return points.filter((point) => {
    if (stripMarks(point.title).includes(plain) || stripMarks(point.pattern).includes(plain)) return true;
    if (han) {
      const haystack = point.pattern + point.examples.map((item) => item.hanzi).join("");
      return han.every((char) => haystack.includes(char));
    }
    return false;
  });
}

/** Nhóm theo chức năng, giữ thứ tự nhóm cho trước và bỏ nhóm rỗng. */
export function groupByFunction<T extends { function: string }>(points: readonly T[], order: readonly string[]): Array<{ function: string; points: T[] }> {
  return order
    .map((name) => ({ function: name, points: points.filter((point) => point.function === name) }))
    .filter((group) => group.points.length > 0);
}
