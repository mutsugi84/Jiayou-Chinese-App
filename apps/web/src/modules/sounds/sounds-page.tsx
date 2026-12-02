"use client";
import { useEffect, useState } from "react";
import type { Sounds } from "@jiayou/content-schema/phase2-sounds";
import { AudioButton } from "../vocab/audio-button";
import { addEntry, gradeDrill, NOTEBOOK_KEY, parseNotebook, removeEntry, type NotebookEntry } from "./sounds-logic";

export function SoundsPage({ data }: { data: Sounds }) {
  const [notes, setNotes] = useState<NotebookEntry[]>([]);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [storageError, setStorageError] = useState(false);
  useEffect(() => { queueMicrotask(() => { try { setNotes(parseNotebook(localStorage.getItem(NOTEBOOK_KEY))); } catch { setStorageError(true); } }); }, []);
  function save(next: NotebookEntry[]) {
    setNotes(next);
    try { localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next)); } catch { setStorageError(true); }
  }
  return <section className="card"><h1>Phát âm tiếng Trung</h1><p>Thử nghiệm · Nghe bằng giọng thiết bị khi có hỗ trợ.</p>
    <h2>Sổ âm hay nhầm</h2>
    {storageError && <p role="alert">Chưa lưu được sổ trên thiết bị này.</p>}
    {notes.length ? <ul>{notes.map((entry) => <li key={entry.key}>{entry.label} · {entry.misses} lần nhầm <button type="button" className="secondary" onClick={() => save(removeEntry(notes, entry.key))}>Bỏ khỏi sổ</button></li>)}</ul> : <p>Sổ trống. Lưu một nhóm âm để luyện lại.</p>}
    <details><summary>Thanh mẫu</summary>{data.initials.map((sound) => <p key={sound.id}><strong>{sound.symbol}</strong> · {sound.descriptionVi} · {sound.examples.map((word) => word.pinyin).join(" · ")}</p>)}</details>
    <details><summary>Vận mẫu</summary>{data.finals.map((sound) => <p key={sound.id}><strong>{sound.symbol}</strong> · {sound.descriptionVi} · {sound.examples.map((word) => word.pinyin).join(" · ")}</p>)}</details>
    <details><summary>Thanh điệu</summary>{data.tones.map((tone) => <section key={tone.id}>
      <h3>{tone.name}</h3><svg viewBox="0 0 100 55" width="100" height="55" aria-hidden="true"><polyline points={tone.contour.map((pitch,i) => [10 + i * 40, 55 - pitch * 9].join(",")).join(" ")} stroke="currentColor" strokeWidth="3" fill="none"/></svg>
      <p>{tone.pitchContourVi} · {tone.tipsVi}</p>
    </section>)}</details>
    <details><summary>Nhóm âm dễ lẫn</summary>{data.confusablePairs.map((pair) => <div key={pair.id}>
      <h3>{pair.label}</h3><p>{pair.tipVi}</p><p>{pair.items.map((item) => item.pinyin).join(" · ")}</p>
      <button type="button" className="secondary" onClick={() => save(addEntry(notes, "pair", pair.id, pair.label, false, new Date()))}>Lưu vào sổ</button>
    </div>)}</details>
    <details><summary>Bài luyện nhận biết</summary>{data.drills.map((item) => <fieldset key={item.id}>
      <legend>{item.prompt}</legend><AudioButton audio={undefined} text={item.hanzi}/>
      {item.choices.map((choice) => <button type="button" className="secondary" key={choice.id} onClick={() => {
        const result = gradeDrill(item, choice.id);
        if (!result) return;
        setFeedback({ ...feedback, [item.id]: (result.correct ? "Đúng rồi. " : "Thử lại nhé. ") + item.explanationVi });
        if (!result.correct && !feedback[item.id]) save(addEntry(notes, "drill", item.id, item.prompt, true, new Date()));
      }}>{choice.label}</button>)}
      {feedback[item.id] && <p role="status">{feedback[item.id]}</p>}
    </fieldset>)}</details>
  </section>;
}
