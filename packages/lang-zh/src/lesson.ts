import content from "../../../content/zh/goi-mon-r2.json" with { type: "json" };
import { studyEventSchema, type StudyEvent } from "@jiayou/content-schema/study";

export const { pack, dialogue, terms, cupStrokes, audioManifest } = content;
export type ChoiceId = (typeof pack.choices)[number]["id"];
export type { StudyEvent };

export function parseStudyEvent(raw: unknown): StudyEvent | null {
  const parsed = studyEventSchema.safeParse(raw);
  if (!parsed.success) return null;
  const event = parsed.data;
  return event.packId === pack.id &&
    (event.revision === 1 || event.revision === pack.revision) &&
    event.schemaVersion === pack.schemaVersion &&
    pack.choices.some(({ id }) => id === event.choiceId) &&
    Number.isFinite(Date.parse(event.occurredAt)) &&
    new Date(event.occurredAt).toISOString() === event.occurredAt
    ? event : null;
}

export function checkWriting(value: string) {
  const text = value.normalize("NFKC").replace(/[\s，。！？、,.!?]/gu, "");
  return /^(?:请(?:帮我)?(?:把)?|能(?:不能)?(?:帮我)?(?:把)?|可以(?:帮我)?(?:把)?|把)?(?:这碗)?(?:面|面条)(?:换成|换|改成)(?:一碗)?米饭(?:吗|好吗|谢谢)?$/u.test(text);
}
