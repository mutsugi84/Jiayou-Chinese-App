import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const source = z.object({ id, citation: text, license: text }).strict();
const word = z.object({ id, hanzi: text, pinyin: text, meaning: text, hanViet: text, sourceId: id }).strict();
const audio = z.discriminatedUnion("status", [
  z.object({ status: z.literal("missing") }).strict(),
  z.object({
    status: z.literal("available"),
    file: z.string().regex(/^[a-z0-9-]+\.wav$/),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    durationMs: z.number().int().positive(),
    sourceId: id,
    voice: z.enum(["human", "tts"]),
  }).strict(),
]);
const question = z.object({
  id,
  wordId: id,
  type: z.enum(["recognition", "recall", "use"]),
  prompt: text,
  answerId: id,
  choices: z.array(z.object({ id, text, meaningId: id }).strict()).min(2).max(4),
}).strict();
const lesson = z.object({
  id,
  title: text,
  intro: text,
  track: z.enum(["pinyin", "hsk1"]),
  minutes: z.number().int().min(5).max(8),
  status: z.enum(["draft", "auto-checked"]),
  sourceId: id,
  culture: z.object({ text, sourceId: id }).strict(),
  introduces: z.array(id).min(1),
  audio,
  questions: z.array(question).min(8).max(16),
}).strict();

export const phase1CatalogSchema = z.object({
  version: z.literal(1),
  sources: z.array(source).min(1),
  words: z.array(word).min(1),
  lessons: z.array(lesson).length(14),
}).strict();

export const phase1DictionarySchema = z.array(z.object({
  hanzi: text,
  readings: z.array(text).min(1),
  sourceId: id,
  hsk1SourceId: id.optional(),
  referencePage: z.number().int().positive().optional(),
}).strict()).min(1);

export type Phase1Catalog = z.infer<typeof phase1CatalogSchema>;
type Dictionary = z.infer<typeof phase1DictionarySchema>;

const canonical = (value: string) => value.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

export function checkPhase1Catalog(catalog: Phase1Catalog, dictionary: Dictionary, allowDrafts = false): string[] {
  const issues: string[] = [];
  const checkDistinct = (label: string, values: readonly string[]) => {
    if (new Set(values).size !== values.length) issues.push(`${label}: duplicate value`);
  };
  const sources = new Set(catalog.sources.map(({ id }) => id));
  const words = new Map(catalog.words.map((entry) => [entry.id, entry]));
  const readings = new Map(dictionary.map((entry) => [entry.hanzi, entry]));
  checkDistinct("sources", catalog.sources.map(({ id }) => id));
  checkDistinct("words", catalog.words.map(({ id }) => id));
  checkDistinct("dictionary", dictionary.map(({ hanzi }) => hanzi));
  checkDistinct("lessons", catalog.lessons.map(({ id }) => id));

  for (const entry of catalog.words) {
    const reference = readings.get(entry.hanzi);
    if (!sources.has(entry.sourceId)) issues.push(`${entry.id}: unknown source`);
    if (!reference || !sources.has(reference.sourceId) ||
        !reference.readings.some((reading) => canonical(reading) === canonical(entry.pinyin))) {
      issues.push(`${entry.id}: pinyin differs from the source dictionary`);
    }
  }

  const introduced = new Set<string>();
  const allowedHan = new Set<string>();
  const tracks = { pinyin: 0, hsk1: 0 };
  for (const entry of catalog.lessons) {
    const { id, questions } = entry;
    if (entry.track === "pinyin" && tracks.hsk1) issues.push(`${id}: pinyin must precede HSK lessons`);
    tracks[entry.track]++;
    for (const sourceId of [entry.sourceId, entry.culture.sourceId,
      ...(entry.audio.status === "available" ? [entry.audio.sourceId] : [])]) {
      if (!sources.has(sourceId)) issues.push(`${id}: unknown source ${sourceId}`);
    }
    if (entry.audio.status === "available" && entry.audio.file !== `${id}.wav`) {
      issues.push(`${id}: audio filename must match lesson id`);
    }
    checkDistinct(`${id} introductions`, entry.introduces);
    if (!allowDrafts && entry.status !== "auto-checked") issues.push(`${id}: draft is not a candidate for the G1 catalog`);
    for (const wordId of entry.introduces) {
      const item = words.get(wordId);
      if (!item) { issues.push(`${id}: unknown word ${wordId}`); continue; }
      if (introduced.has(wordId)) issues.push(`${id}: word introduced more than once: ${wordId}`);
      introduced.add(wordId);
      for (const character of item.hanzi.match(/\p{Script=Han}/gu) ?? []) allowedHan.add(character);
      if (!questions.some((item) => item.wordId === wordId)) issues.push(`${id}: new word has no question: ${wordId}`);
    }
    checkDistinct(`${id} questions`, questions.map(({ id }) => id));
    const stageOrder = ["recognition", "recall", "use"];
    const stages = questions.map(({ type }) => stageOrder.indexOf(type));
    if (new Set(stages).size !== 3 || stages.some((stage, index) => index > 0 && stage < stages[index - 1])) {
      issues.push(`${id}: exercises must progress from recognition to recall to use`);
    }
    for (const item of questions) {
      const label = `${id}/${item.id}`;
      if (!introduced.has(item.wordId)) issues.push(`${label}: word not yet introduced`);
      const word = words.get(item.wordId);
      if (entry.track === "hsk1" && word) {
        const levelSource = readings.get(word.hanzi)?.hsk1SourceId;
        if (!levelSource || !sources.has(levelSource) || !readings.get(word.hanzi)?.referencePage) {
          issues.push(`${label}: no HSK 1 reference for ${word.id}`);
        }
      }
      checkDistinct(`${label} choice ids`, item.choices.map(({ id }) => id));
      checkDistinct(`${label} choice meanings`, item.choices.map(({ meaningId }) => meaningId));
      checkDistinct(`${label} choice text`, item.choices.map(({ text }) => canonical(text)));
      if (item.choices.filter(({ id }) => id === item.answerId).length !== 1) {
        issues.push(`${label}: expected exactly one matching answer`);
      }
    }
    const material = [entry.title, entry.intro, entry.culture.text,
      ...questions.flatMap(({ prompt, choices }) => [prompt, ...choices.map(({ text }) => text)])].join(" ");
    const unknownHan = new Set((material.match(/\p{Script=Han}/gu) ?? []).filter((character) => !allowedHan.has(character)));
    if (unknownHan.size) issues.push(`${id}: characters not introduced: ${[...unknownHan].join("")}`);
  }
  if (tracks.pinyin !== 6 || tracks.hsk1 !== 8) issues.push("Expected 6 pinyin lessons and 8 HSK 1 lessons");
  return issues;
}
