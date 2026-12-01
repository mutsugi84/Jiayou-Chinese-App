import type { Phase1Catalog } from "@jiayou/content-schema/phase1-content";
import type { StudyEvent } from "@jiayou/content-schema/study";
import data from "../../../../../content/zh/phase1/catalog.json";

export const catalog = data as Phase1Catalog;
export type CatalogLesson = Phase1Catalog["lessons"][number];
export const catalogWords = new Map(catalog.words.map((word) => [word.id, word]));
const prefix = "phase1-";

export function catalogEvent(lessonId: string, action: string): StudyEvent {
  return {
    id: crypto.randomUUID(), packId: prefix + lessonId, revision: catalog.version,
    schemaVersion: 1, choiceId: action, occurredAt: new Date().toISOString(),
  };
}

export function decodeCatalogEvent(event: StudyEvent) {
  if (!event.packId.startsWith(prefix) || event.revision !== catalog.version || event.schemaVersion !== 1) return null;
  const lesson = catalog.lessons.find(({ id }) => prefix + id === event.packId);
  if (!lesson) return null;
  if (event.choiceId === "start") return { kind: "start" as const, lesson };
  const [key, value, ...extra] = event.choiceId.split(":");
  if (extra.length) return null;
  if (key.startsWith("review-")) {
    const wordId = key.slice("review-".length);
    if (!lesson.introduces.includes(wordId)) return null;
    const rating = value === "1" ? 1 : value === "2" ? 2 : value === "3" ? 3 : value === "4" ? 4 : null;
    return rating === null ? null : { kind: "review" as const, lesson, wordId, rating };
  }
  const question = lesson.questions.find(({ id }) => key === id);
  if (!question || !question.choices.some(({ id }) => id === value)) return null;
  return { kind: "answer" as const, lesson, question, choice: value };
}
