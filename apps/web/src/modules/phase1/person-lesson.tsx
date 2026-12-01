"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { answerInteraction, beginPractice, startLesson, type Result, type LessonSession } from "@jiayou/core/lesson-engine";
import copy from "./person-lesson.vi.json";
import { readPersonProgress, savePersonSession } from "./person-state";
import { PersonTerm } from "./person-term";

function setup() {
  const interactions = copy.questions.flatMap(({ id, stage }) => {
    if (stage === "recognition" || stage === "recall" || stage === "use") return [{ id, stage } as const];
    return [];
  });
  return startLesson("p1-person-draft", interactions);
}

export function PersonLesson() {
  const [session, setSession] = useState(setup);
  const [selected, setSelected] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);
  const current = session.ok ? session.value : null;
  const question = copy.questions.find(({ id }) => id === current?.currentInteractionId);

  useEffect(() => {
    let active = true;
    readPersonProgress().then((progress) => {
      if (!active) return;
      if (progress) setSession({ ok: true, value: progress.session });
      setReady(true);
    }).catch(() => {
      if (active) setSaveError(true);
    });
    return () => { active = false; };
  }, []);

  async function advance(next: Result<LessonSession>) {
    if (saving) return;
    setSaving(true);
    try {
      if (next.ok) await savePersonSession(next.value);
      setSaveError(false);
    } catch {
      setSaveError(true);
      return;
    } finally {
      setSaving(false);
    }
    setSession(next);
    setSelected(null);
  }

  return (
    <section className="card lesson-empty" aria-labelledby="p1-person-title">
      <p className="eyebrow">{copy.status}</p>
      <h1 id="p1-person-title">{copy.title}</h1>
      {!ready && !saveError && <p role="status">{copy.loading}</p>}
      {saveError && <p role="alert">{copy.storageError}</p>}
      {ready && current?.stage === "intro" && <>
        <p>{copy.intro}</p>
        <button type="button" disabled={saving} onClick={() => advance(beginPractice(current))}>{copy.start}</button>
      </>}
      {ready && current?.status === "in_progress" && <PersonTerm />}
      {current && question && (
        <div>
          <h2>{question.prompt}</h2>
          <div className="lesson-actions">
            {question.choices.map((choice, index) => (
              <button
                type="button"
                key={choice}
                lang={question.lang}
                aria-pressed={selected === index}
                disabled={selected !== null}
                onClick={() => setSelected(index)}
              >{choice}</button>
            ))}
          </div>
          {selected !== null && <>
            <p role="status">
              {selected === question.answer ? copy.correct : copy.retry} {question.choices[question.answer]}
            </p>
            <button type="button" disabled={saving} onClick={() => advance(answerInteraction(current, selected === question.answer))}>
              {copy.next}
            </button>
          </>}
        </div>
      )}
      {current?.status === "completed" && <>
        <p>{copy.summary}</p>
        <p>{copy.culture}</p>
        <button type="button" disabled={saving} onClick={() => advance(setup())}>{copy.restart}</button>
      </>}
      {!session.ok && <>
        <p role="alert">{copy.error}</p>
        <button type="button" onClick={() => advance(setup())}>{copy.restart}</button>
      </>}
      <Link className="home-action" href="/">{copy.exit}</Link>
    </section>
  );
}
