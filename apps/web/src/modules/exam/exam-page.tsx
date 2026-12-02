"use client";

import { useEffect, useState } from "react";
import type { ExamPack } from "@jiayou/content-schema/exam";
import {
  createExamAttempt,
  expireExam,
  saveExamAnswer,
  scoreObjective,
  startExam,
  submitExam,
  type ExamAttempt,
  type ExamForm,
} from "@jiayou/core/exam";
import copy from "@/i18n/vi.json";

const ATTEMPT_KEY = "jiayou-exam-attempt:hsk1-mock-1";

export function ExamPage({ pack }: { pack: ExamPack }) {
  const form = pack.forms[0] as ExamForm;
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(ATTEMPT_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as ExamAttempt;
          if (saved.formId === form.id && saved.formRevision === form.revision && saved.formHash === form.hash) {
            setAttempt(expireExam(saved, Date.now()));
            return;
          }
        }
        setAttempt(createExamAttempt(form, crypto.randomUUID()));
      } catch {
        setStorageError(true);
        setAttempt(createExamAttempt(form, "in-memory-attempt"));
      }
    });
  }, [form]);

  useEffect(() => {
    if (!attempt) return;
    try { localStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt)); } catch {
      queueMicrotask(() => setStorageError(true));
    }
  }, [attempt]);

  useEffect(() => {
    if (attempt?.status !== "in_progress") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [attempt?.status]);

  useEffect(() => {
    if (attempt?.status !== "in_progress") return;
    const expired = expireExam(attempt, now);
    if (expired.status !== attempt.status) queueMicrotask(() => setAttempt(expired));
  }, [attempt, now]);

  function begin() {
    if (!attempt) return;
    setAttempt(startExam(attempt, form, now));
  }

  function answer(questionId: string, choiceId: string) {
    if (!attempt) return;
    setAttempt(saveExamAnswer(attempt, questionId, choiceId, now));
  }

  function submit() {
    if (!attempt) return;
    setAttempt(submitExam(attempt, now));
  }

  const remainingMs = attempt?.expiresAt ? Math.max(0, attempt.expiresAt - now) : null;
  const report = attempt?.status === "submitted" ? scoreObjective(form, attempt.answers) : null;

  return (
    <section className="card exam-page">
      <p className="status-chip">{form.label}</p>
      <h1>{copy.exam.title}</h1>
      <p>{copy.exam.preflight}</p>
      <h2>{copy.exam.modesTitle}</h2>
      <ul>{copy.exam.modes.map((mode) => <li key={mode.title}><strong>{mode.title}</strong> — {mode.description}</li>)}</ul>
      {storageError && <p role="alert">{copy.exam.storageError}</p>}
      {!attempt || attempt.status === "ready" ? (
        <>
          <h2>{copy.exam.formTitle}</h2>
          <p>{copy.exam.duration.replace("{minutes}", String(form.durationMs / 60000))}</p>
          <p>{copy.exam.source.replace("{source}", form.source).replace("{rights}", form.rights)}</p>
          <button type="button" className="primary" onClick={begin}>{copy.exam.begin}</button>
        </>
      ) : attempt.status === "expired" ? (
        <><h2>{copy.exam.expired}</h2><button type="button" className="secondary" onClick={() => setAttempt(createExamAttempt(form, crypto.randomUUID()))}>{copy.exam.retry}</button></>
      ) : attempt.status === "submitted" ? (
        <>
          <h2>{copy.exam.report}</h2>
          {report && <p>{copy.exam.score.replace("{correct}", String(report.correct)).replace("{total}", String(report.total))}</p>}
          <p>{copy.exam.noPrediction}</p>
          <ul>{form.sections.map((section) => <li key={section.id}>{section.title}: {section.questions.filter((question) => attempt.answers[question.id] === question.answerId).length}/{section.questions.length}</li>)}</ul>
          <p>{copy.exam.next}</p>
        </>
      ) : (
        <>
          <p role="timer"><strong>{copy.exam.timeRemaining}</strong> {remainingMs === null ? "" : `${Math.floor(remainingMs / 60000)}:${String(Math.floor((remainingMs % 60000) / 1000)).padStart(2, "0")}`}</p>
          {form.sections.map((section) => (
            <fieldset key={section.id}>
              <legend>{section.title}</legend>
              {section.questions.map((question) => (
                <div key={question.id}>
                  <p>{question.prompt}</p>
                  {question.choices.map((choice) => (
                    <button type="button" className={attempt.answers[question.id] === choice.id ? "primary" : "secondary"} key={choice.id} onClick={() => answer(question.id, choice.id)}>
                      {choice.text}
                    </button>
                  ))}
                </div>
              ))}
            </fieldset>
          ))}
          <button type="button" className="primary" onClick={submit}>{copy.exam.submit}</button>
        </>
      )}
    </section>
  );
}
