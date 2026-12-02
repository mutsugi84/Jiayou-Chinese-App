"use client";

import { useState } from "react";
import type { Hsk23Pack } from "@jiayou/content-schema/hsk23";
import { buildHskPlan, type HskLevel } from "@jiayou/core/hsk-plan";
import vi from "@/i18n/vi.json";

export function Hsk23Page({ packs }: { packs: readonly Hsk23Pack[] }) {
  const [level, setLevel] = useState<"HSK2" | "HSK3">("HSK2");
  const [minutes, setMinutes] = useState(30);
  const [timezone, setTimezone] = useState("Asia/Ho_Chi_Minh");
  const [examDate, setExamDate] = useState("");
  const pack = packs.find((item) => item.level === level)!;
  const plan = buildHskPlan({
    level: level as HskLevel,
    goalMinutes: minutes,
    examDate: examDate || null,
    timezone,
    offDays: [],
    now: new Date().toISOString(),
  });

  return (
    <section className="card">
      <p className="status-chip">{pack.label}</p>
      <h1>Lộ trình HSK 2–3</h1>
      <nav aria-label="Cấp HSK">
        {packs.map((item) => <button type="button" className={level === item.level ? "primary" : "secondary"} key={item.level} onClick={() => setLevel(item.level)}>{item.level}</button>)}
      </nav>

      <h2>{pack.level} · {pack.label}</h2>
      <h3>Từ vựng</h3>
      <ul>{pack.vocabulary.map((item) => <li key={item.id} lang="zh-Hans"><strong>{item.hanzi}</strong> · {item.pinyin} · {item.meaningVi}<br />{item.example}</li>)}</ul>
      <h3>Ngữ pháp</h3>
      {pack.grammar.map((item) => <article key={item.id}><h4>{item.title}</h4><p><strong>Câu đúng:</strong> {item.correct}</p><p><strong>Dễ sai:</strong> {item.commonError}</p><p>{item.explanationVi}</p></article>)}
      <h3>Đọc</h3>
      {pack.reading.map((item) => <article key={item.id}><h4>{item.titleVi}</h4><p lang="zh-Hans">{item.passage}</p><p>{item.question}</p><details><summary>Đáp án</summary><p>{item.answer}</p></details></article>)}
      <h3>Nghe</h3>
      {pack.listening.map((item) => <article key={item.id}><p>{item.cue}</p><details><summary>Transcript</summary><p lang="zh-Hans">{item.transcript}</p></details><p>{item.question}</p><details><summary>Đáp án</summary><p>{item.answer}</p></details></article>)}

      <h2>{vi.hskPlan?.title ?? "Planner"}</h2>
      <label>Mục tiêu phút/ngày
        <select value={minutes} onChange={(event) => setMinutes(Number(event.currentTarget.value))}>
          {[10, 30, 180, 720].map((value) => <option key={value} value={value}>{value} phút</option>)}
        </select>
      </label>
      <label>Múi giờ
        <select value={timezone} onChange={(event) => setTimezone(event.currentTarget.value)}>
          <option value="Asia/Ho_Chi_Minh">Asia/Ho_Chi_Minh</option>
          <option value="UTC">UTC</option>
        </select>
      </label>
      <label>Ngày thi
        <input type="date" value={examDate} onChange={(event) => setExamDate(event.currentTarget.value)} />
      </label>
      <ul>{plan.blocks.map((block) => <li key={block.skill}>{block.label}: {block.minutes} phút</li>)}</ul>
      <p><small>Policy {plan.policyVersion} · Tổng {plan.totalMinutes} phút · {plan.timezone}</small></p>
    </section>
  );
}
