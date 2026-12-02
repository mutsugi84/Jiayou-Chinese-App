"use client";
import { useState } from "react";
import type { GrammarPoint, GrammarPractice } from "@jiayou/content-schema/phase2-grammar";
import { filterPoints, gradeChoose, gradeFix, gradeReorder, scrambleTokens } from "./grade";
import { CatalogReport } from "../phase1/catalog-report";

function Practice({ item }: { item: GrammarPractice }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [positions, setPositions] = useState<number[]>([]);
  const [value, setValue] = useState("");
  const [result, setResult] = useState("");
  const tokens = item.kind === "reorder" ? scrambleTokens(item.tokens, item.accepted) : [];
  return <fieldset><legend>{item.prompt}</legend>
    {item.kind === "choose" && item.choices.map(({ id, text }) => <label className="inline-option" key={id}>
      <input type="checkbox" checked={picked.includes(id)} onChange={() => setPicked(picked.includes(id) ? picked.filter((key) => key !== id) : [...picked, id])}/>{text}
    </label>)}
    {item.kind === "reorder" && <><p lang="zh-Hans">{positions.map((i) => tokens[i]).join(" ")}</p>{tokens.map((token, i) => <button type="button" key={i} disabled={positions.includes(i)} onClick={() => setPositions([...positions, i])}>{token}</button>)}<button type="button" onClick={() => setPositions([])}>Xếp lại</button></>}
    {item.kind === "fix" && <label>Sửa {item.given} <input value={value} onChange={(e) => setValue(e.target.value)}/></label>}
    <button type="button" onClick={() => setResult(item.kind === "choose" ? gradeChoose(picked, item.answerIds) : item.kind === "fix" ? gradeFix(value, item.accepted) : gradeReorder(positions.map((i) => tokens[i]), item.accepted))}>Kiểm tra</button>
    {result && <p role="status">{result === "correct" ? "Đúng rồi. " : "Thử lại nhé. "}{item.explanationVi}</p>}
  </fieldset>;
}
export function GrammarBrowser({ points }: { points: GrammarPoint[] }) {
  const [query, setQuery] = useState("");
  return <section className="card"><h1>Ngữ pháp HSK 1</h1><p>Thử nghiệm</p>
    <label>Tìm cấu trúc <input value={query} onChange={(e) => setQuery(e.target.value)}/></label>
    {filterPoints(points, query).map((point) => <details key={point.id}><summary>{point.title} · {point.pattern}</summary>
      <p>{point.explanationVi}</p>{point.examples.map((line) => <p key={line.hanzi}><span lang="zh-Hans">{line.hanzi}</span> · {line.pinyin} · {line.vietnamese}</p>)}
      {point.commonMistakes.map((entry) => <p key={entry.wrong.hanzi}>{entry.wrong.hanzi} → {entry.right.hanzi} · {entry.reasonVi}</p>)}
      {point.practice.map((item) => <Practice key={item.id} item={item}/>)}
      <CatalogReport lessonId="grammar" cardId={point.id}/>
    </details>)}
  </section>;
}
