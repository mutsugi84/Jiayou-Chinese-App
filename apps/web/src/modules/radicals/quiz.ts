import { createSeededRng } from "@jiayou/core/seeded-rng";

export type QuizRadical = {
  id: string;
  glyph: string;
  nameVi: string;
  exampleChars: ReadonlyArray<{ char: string; pinyin: string; meaningVi: string }>;
};

export type QuizOption = { id: string; glyph: string; nameVi: string };

export type QuizQuestion = {
  char: string;
  pinyin: string;
  meaningVi: string;
  options: QuizOption[];
  answerId: string;
};

/** Một số chữ chứa thêm bộ khác ngoài bộ đang học; các bộ này không được làm đáp án nhiễu. */
export const alsoContains: Readonly<Record<string, readonly string[]>> = {
  字: ["mian"], 好: ["zi"], 妈: ["ma"], 明: ["ri"], 想: ["mu-wood", "mu-eye"], 问: ["kou"],
  间: ["ri"], 哪: ["fu"], 院: ["mian"], 客: ["kou"], 容: ["kou"], 喝: ["ri"], 语: ["kou"],
  词: ["kou"], 课: ["mu-wood"], 说: ["kou"], 椅: ["kou"], 菜: ["mu-wood"], 茶: ["mu-wood", "ren"],
  蕉: ["huo"], 钟: ["kou"], 错: ["ri"], 和: ["kou"], 简: ["men", "ri"], 答: ["kou"], 看: ["shou"],
  教: ["zi"], 结: ["kou"], 店: ["kou"], 床: ["mu-wood"], 凉: ["kou"], 们: ["men"], 做: ["kou"],
  点: ["kou"], 坐: ["ren"], 意: ["ri"], 懂: ["cao", "tu"], 时: ["tu"], 等: ["tu"], 洗: ["tu"],
  走: ["tu"], 起: ["tu"], 室: ["tu"], 热: ["shou"], 桌: ["ri"],
};

/** Băm chuỗi thành hạt giống uint32 (FNV-1a) để xáo trộn xác định theo id. */
export function seedFromText(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function shuffle<T>(items: readonly T[], next: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(next() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

/** Tạo câu hỏi nhận diện bộ cho mọi chữ ví dụ của một bộ. Cùng đầu vào luôn cho cùng kết quả. */
export function buildQuiz(target: QuizRadical, all: readonly QuizRadical[], optionCount = 4): QuizQuestion[] {
  return target.exampleChars.flatMap((example) => {
    const rng = createSeededRng(seedFromText(target.id + ":" + example.char));
    if (!rng.ok) return [];
    const blocked = new Set(alsoContains[example.char] ?? []);
    const pool = all.filter((radical) => radical.id !== target.id && radical.glyph !== target.glyph
      && !blocked.has(radical.id) && !radical.exampleChars.some((item) => item.char === example.char));
    const distractors = shuffle(pool, rng.value.next).slice(0, optionCount - 1);
    const options = shuffle([target, ...distractors], rng.value.next)
      .map(({ id, glyph, nameVi }) => ({ id, glyph, nameVi }));
    return [{ char: example.char, pinyin: example.pinyin, meaningVi: example.meaningVi, options, answerId: target.id }];
  });
}
