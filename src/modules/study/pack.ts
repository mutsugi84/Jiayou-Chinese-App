export const pack = {
  id: "jiayou-intro-order",
  revision: 1,
  schemaVersion: 1,
  status: "draft",
  sample: {
    hanzi: "请给我一碗面。",
    pinyin: "Qǐng gěi wǒ yì wǎn miàn.",
    meaning: "Cho tôi một bát mì.",
  },
  prompt: "Bạn muốn gọi hai cốc trà. Bạn sẽ nói câu nào?",
  choices: [
    { id: "one-tea", text: "请给我一杯茶。", feedback: "一杯 là một cốc. Hãy dùng 两杯 để gọi hai cốc." },
    { id: "two-teas", text: "请给我两杯茶。", feedback: "两杯 là hai cốc, còn 茶 là trà. Bạn đã chọn đúng món và số lượng." },
    { id: "two-noodles", text: "请给我两碗面。", feedback: "两碗面 là hai bát mì. Dùng 两杯茶 để gọi hai cốc trà." },
  ],
  answerId: "two-teas",
  answerPinyin: "Qǐng gěi wǒ liǎng bēi chá.",
} as const;

export type ChoiceId = (typeof pack.choices)[number]["id"];

export type StudyEvent = {
  id: string;
  packId: typeof pack.id;
  revision: number;
  schemaVersion: number;
  choiceId: ChoiceId;
  occurredAt: string;
};

export function parseStudyEvent(raw: unknown): StudyEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const event = raw as Record<string, unknown>;
  const choice = pack.choices.find(({ id }) => id === event.choiceId);
  if (
    typeof event.id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(event.id) ||
    event.packId !== pack.id ||
    event.revision !== pack.revision ||
    event.schemaVersion !== pack.schemaVersion ||
    !choice ||
    typeof event.occurredAt !== "string" ||
    !Number.isFinite(Date.parse(event.occurredAt)) ||
    new Date(event.occurredAt).toISOString() !== event.occurredAt
  ) return null;

  return {
    id: event.id,
    packId: pack.id,
    revision: pack.revision,
    schemaVersion: pack.schemaVersion,
    choiceId: choice.id,
    occurredAt: event.occurredAt,
  };
}
