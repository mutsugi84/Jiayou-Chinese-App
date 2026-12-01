import assert from "node:assert/strict";
import test from "node:test";
import {
  checkPhase1Catalog, phase1CatalogSchema, phase1DictionarySchema,
} from "../packages/content-schema/src/phase1-content.ts";

function fixture() {
  const hanzi = [..."一二三四五六七八九十百千万人"];
  const words = hanzi.map((character, index) => ({
    id: `word-${index}`, hanzi: character, pinyin: "fixture", hanViet: "fixture",
    meaning: "fixture", sourceId: "test-source",
  }));
  const catalog = phase1CatalogSchema.parse({
    version: 1,
    sources: [{ id: "test-source", citation: "Synthetic test fixture", license: "Test only" }],
    words,
    lessons: words.map((word, index) => ({
      id: `lesson-${index}`, title: word.hanzi, intro: word.hanzi, track: index < 6 ? "pinyin" : "hsk1",
      minutes: 5, status: "auto-checked", sourceId: "test-source",
      culture: { text: word.hanzi, sourceId: "test-source" }, introduces: [word.id],
      audio: { status: "missing" },
      questions: Array.from({ length: 8 }, (_, question) => ({
        id: `question-${question}`, wordId: word.id,
        type: question < 3 ? "recognition" : question < 6 ? "recall" : "use",
        prompt: word.hanzi, answerId: "correct",
        choices: [
          { id: "correct", text: "Một", meaningId: "first" },
          { id: "other", text: "Hai", meaningId: "second" },
        ],
      })),
    })),
  });
  const dictionary = phase1DictionarySchema.parse(words.map((word) => ({
    hanzi: word.hanzi, readings: [word.pinyin], sourceId: "test-source", hsk1SourceId: "test-source", referencePage: 1,
  })));
  return { catalog, dictionary };
}

test("the catalog accepts the explicit missing-audio flag and refuses claimed review levels", () => {
  const { catalog, dictionary } = fixture();
  assert.deepEqual(checkPhase1Catalog(catalog, dictionary), []);
  catalog.lessons[0].status = "owner-reviewed";
  assert.equal(phase1CatalogSchema.safeParse(catalog).success, false);
});

test("catalog validation identifies pinyin, character scope, distractors, level references and broken answers", () => {
  const { catalog, dictionary } = fixture();
  catalog.words[0].pinyin = "different";
  delete dictionary[6].hsk1SourceId;
  const question = catalog.lessons[0].questions[0];
  question.choices[1].meaningId = question.choices[0].meaningId;
  question.answerId = "invalid";
  question.prompt = "龍";
  const result = checkPhase1Catalog(catalog, dictionary).join("\n");
  for (const marker of ["pinyin differs", "characters not introduced", "duplicate value",
    "no HSK 1 reference", "exactly one matching answer"]) {
    assert.ok(result.includes(marker), marker);
  }
});
