"use client";

import type { CardKind } from "@jiayou/core/vocab-review";
import { useState } from "react";
import { AudioButton } from "./audio-button";
import { plainPinyin } from "./search";
import { clozeSentence } from "./tokenize";
import type { Sense } from "./types";
import t from "./vocab.vi.json";

const none = { status: "missing" } as const;

/** Chọn câu ví dụ cho thẻ theo số lần đã ôn để các lượt sau thấy câu khác nhau (xác định, không ngẫu nhiên). */
export function exampleFor(sense: Sense, reps: number) {
  const usable = sense.examples.filter((example) => example.hanzi.includes(sense.headword));
  const list = usable.length ? usable : sense.examples;
  return list[reps % list.length];
}

export function collocationFor(sense: Sense, reps: number) {
  const usable = sense.collocations.filter((item) => item.hanzi.includes(sense.headword));
  return usable.length ? usable[reps % usable.length] : undefined;
}

/** Mặt trước/sau của một thẻ. Mặt sau chỉ hiện khi đã thử nhớ và bấm "Xem đáp án". */
export function CardFace({ sense, kind, revealed, reps }: { sense: Sense; kind: CardKind; revealed: boolean; reps: number }) {
  const [typed, setTyped] = useState("");
  const example = exampleFor(sense, reps);
  const showImage = sense.image && (kind === "recall" || kind === "write");
  const image = showImage && sense.image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img className="face-image" src={"/img/vocab/" + sense.image.file} alt={sense.image.alt} width={sense.image.width} height={sense.image.height} />
    : null;

  const answerHead = <>
    <p className="face-hanzi" lang="zh-Hans">{sense.headword}</p>
    <p className="face-pinyin">{sense.pinyin}</p>
    <AudioButton audio={sense.audio.normal} text={sense.headword} />
  </>;
  const answerMeaning = <>
    <p className="face-meaning">{sense.meaningVi}</p>
    {sense.hanViet && <p className="muted">{t.card.hanViet}: {sense.hanViet}</p>}
  </>;

  if (kind === "recognize") {
    return <div className="face">
      <p className="face-kind">{t.kinds.recognize}</p>
      <p className="face-hanzi" lang="zh-Hans">{sense.headword}</p>
      {revealed && <>
        <p className="face-pinyin">{sense.pinyin}</p>
        <AudioButton audio={sense.audio.normal} text={sense.headword} />
        {answerMeaning}
        <p className="face-example" lang="zh-Hans">{example.hanzi}</p>
        <p className="muted">{example.pinyin} · {example.vietnamese}</p>
      </>}
    </div>;
  }
  if (kind === "listen") {
    return <div className="face">
      <p className="face-kind">{t.kinds.listen}</p>
      <p>{t.faces.listenPrompt}</p>
      <AudioButton audio={sense.audio.normal} text={sense.headword} />
      {revealed && <>{answerHead}{answerMeaning}</>}
    </div>;
  }
  if (kind === "recall") {
    const match = typed.trim()
      ? (typed.trim() === sense.headword || plainPinyin(typed) === plainPinyin(sense.pinyin) ? "match" : "differ") : null;
    return <div className="face">
      <p className="face-kind">{t.kinds.recall}</p>
      {image}
      <p className="face-meaning">{sense.meaningVi}</p>
      <label className="face-input">{t.faces.recallInput}
        <input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" lang="zh-Hans" disabled={revealed} />
      </label>
      {revealed && <>
        {match && <p role="status" className="face-match" data-match={match}>{match === "match" ? t.faces.match : t.faces.differ}</p>}
        {answerHead}
      </>}
    </div>;
  }
  if (kind === "cloze") {
    const parts = clozeSentence(example.hanzi, sense.headword);
    return <div className="face">
      <p className="face-kind">{t.kinds.cloze}</p>
      <p className="face-example" lang="zh-Hans">{parts ? <>{parts.before}<span className="blank" aria-label={t.faces.blank}>＿＿</span>{parts.after}</> : example.hanzi}</p>
      <p className="muted">{example.vietnamese}</p>
      <p className="muted">{t.faces.clozeHint}: {sense.meaningViShort ?? sense.meaningVi}</p>
      {revealed && <>
        <p className="face-example" lang="zh-Hans">{example.hanzi}</p>
        <p className="face-pinyin">{example.pinyin}</p>
        <AudioButton audio={example.audio} text={example.hanzi} compact />
        {answerHead}
      </>}
    </div>;
  }
  if (kind === "collocation") {
    const item = collocationFor(sense, reps);
    const parts = item ? clozeSentence(item.hanzi, sense.headword) : null;
    return <div className="face">
      <p className="face-kind">{t.kinds.collocation}</p>
      {item ? <>
        <p className="face-example" lang="zh-Hans">{parts ? <>{parts.before}<span className="blank" aria-label={t.faces.blank}>＿＿</span>{parts.after}</> : item.hanzi}</p>
        <p className="muted">{item.vietnamese}</p>
        {revealed && <><p className="face-example" lang="zh-Hans">{item.hanzi}</p><p className="face-pinyin">{item.pinyin}</p><AudioButton audio={item.audio ?? none} text={item.hanzi} compact />{answerHead}</>}
      </> : <p>{answerHead}</p>}
    </div>;
  }
  if (kind === "speak") {
    return <div className="face">
      <p className="face-kind">{t.kinds.speak}</p>
      <p>{t.faces.speakPrompt}</p>
      <p className="face-meaning">{example.vietnamese}</p>
      <p className="muted">{t.faces.speakHint}: <span lang="zh-Hans">{sense.headword}</span></p>
      {revealed && <>
        <p className="face-example" lang="zh-Hans">{example.hanzi}</p>
        <p className="face-pinyin">{example.pinyin}</p>
        <AudioButton audio={example.audio} text={example.hanzi} />
        <p className="muted">{t.faces.speakSelf}</p>
      </>}
    </div>;
  }
  return <div className="face">
    <p className="face-kind">{t.kinds.write}</p>
    {image}
    <p className="face-meaning">{sense.meaningVi}</p>
    <p className="face-pinyin">{sense.pinyin}</p>
    <p>{t.faces.writePrompt}</p>
    {revealed && <p className="face-hanzi" lang="zh-Hans">{sense.headword}</p>}
  </div>;
}
