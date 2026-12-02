"use client";
import Link from "next/link";
import { useState } from "react";
import type { ReadingPassage } from "@jiayou/content-schema/phase2-reading";
import { CatalogReport } from "../phase1/catalog-report";
import { loadSenses } from "../vocab/senses-api";
import { recordSticky } from "../vocab/sticky";
import type { Sense } from "../vocab/types";

export function Passage({ item }: { item: ReadingPassage }) {
  const [saved, setSaved] = useState(false);
  const [gloss, setGloss] = useState<Sense>();
  const [lookup, setLookup] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  async function define(id: string) {
    setSaved(false);
    setGloss(undefined);
    setLookup("Đang tra từ…");
    const word = (await loadSenses([id])).get(id);
    setGloss(word);
    setLookup(word ? "" : "Chưa tra được từ. Cậu có thể thử lại.");
  }
  return <article className="card">
    <Link prefetch={false} href="/doc">Bài đọc</Link>
    <h1>{item.title.vietnamese}</h1><p>HSK 1 · Thử nghiệm</p>
    {item.sentences.map((line) => <section key={line.id}>
      <p lang="zh-Hans">{line.speaker && line.speaker + "："}{line.tokens.map((token, index) => {
        const id = token.senseId;
        return id ? <button type="button" className="secondary" key={index} onClick={() => void define(id)}>{token.text}</button> : <span key={index}>{token.text}</span>;
      })}</p>
      <details><summary>Pinyin và nghĩa</summary><p>{line.pinyin}</p><p>{line.vietnamese}</p></details>
    </section>)}
    <p role="status">{lookup || (gloss && <><span lang="zh-Hans">{gloss.headword}</span> · {gloss.pinyin} · {gloss.meaningVi} · <Link prefetch={false} href={"/tu/" + gloss.senseId}>Mở thẻ từ</Link></>)}</p>
    {gloss && <button type="button" className="secondary" onClick={() => { recordSticky(gloss.senseId, "mark"); setSaved(true); }} disabled={saved}>{saved ? "Đã đánh dấu" : "Đánh dấu chỗ vướng"}</button>}
    {item.questions.map((question) => <fieldset key={question.id}>
      <legend>{question.prompt}</legend>
      {question.choices.map((choice) => <button type="button" className="secondary" key={choice.id} aria-pressed={answers[question.id] === choice.id}
        onClick={() => setAnswers({ ...answers, [question.id]: choice.id })}>{choice.text}</button>)}
      {answers[question.id] && <p role="status">{answers[question.id] === question.answerId ? "Đúng rồi. " : "Thử lại nhé. "}{question.explanation}</p>}
    </fieldset>)}
    <CatalogReport lessonId="reading" cardId={item.id}/>
  </article>;
}
