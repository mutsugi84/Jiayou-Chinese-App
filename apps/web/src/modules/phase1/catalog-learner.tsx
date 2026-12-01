"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SrsRating } from "@jiayou/core/srs";
import vi from "@/i18n/vi.json";
import { catalog, catalogWords } from "./catalog";
import { flushCatalog, rateCatalogCard, readCatalogProgress, saveCatalogAction } from "./catalog-state";
import copy from "./person-lesson.vi.json";
import { CatalogReport } from "./catalog-report";
import { recordStudyMetric } from "./local-analytics";

const labels = vi.phase1;
const hanzi = /\p{Script=Han}/u;

export function CatalogLearner({ view }: { view: "lesson" | "review" | "progress" | "lookup" }) {
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof readCatalogProgress>>>();
  const [lessonId, setLessonId] = useState<string>();
  const [choice, setChoice] = useState<string>();
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (view === "lookup") return;
    let active = true;
    let scope: string | undefined;
    readCatalogProgress().then((value) => {
      if (!active) return;
      scope = value.scope;
      setProgress(value);
      setLessonId(value.active && !value.completed.includes(value.active) ? value.active : undefined);
    }).catch(() => { if (active) setError(true); });
    const onOnline = () => { if (scope) void flushCatalog(scope); };
    window.addEventListener("online", onOnline);
    return () => { active = false; window.removeEventListener("online", onOnline); };
  }, [view]);

  const lesson = catalog.lessons.find(({ id }) => id === lessonId) ??
    catalog.lessons.find(({ id }) => !progress?.completed.includes(id)) ?? catalog.lessons[0];
  const session = progress?.sessions[lesson.id];
  const question = lesson.questions.find(({ id }) => id === session?.currentInteractionId);
  const reviewWord = catalogWords.get(progress?.dueIds[0] ?? "");
  const reviewLesson = reviewWord && catalog.lessons.find(({ introduces }) => introduces.includes(reviewWord.id));
  const lookup = query.trim().toLowerCase();
  const foundWords = lookup ? catalog.words.filter((word) =>
    [word.hanzi, word.meaning, word.pinyin, word.hanViet].some((value) => value.toLowerCase().includes(lookup))) : [];

  async function update(load: () => Promise<Awaited<ReturnType<typeof readCatalogProgress>>>) {
    if (pending) return;
    setPending(true);
    try {
      const next = await load();
      if (progress && next.completed.length > progress.completed.length) recordStudyMetric("lesson");
      if (progress && next.reviews > progress.reviews) recordStudyMetric("review");
      setProgress(next);
      setChoice(undefined);
      setRevealed(false);
      setError(false);
    } catch { setError(true); }
    finally { setPending(false); }
  }

  function start() {
    if (!progress) return;
    setLessonId(lesson.id);
    void update(() => saveCatalogAction(progress.scope, lesson, "start"));
  }

  return <section className="card lesson-empty">
    <p className="eyebrow">{labels.experimental}</p>
    <h1>{view === "lesson" ? lesson.title : vi[view].heading}</h1>
    {error && <p role="alert">{copy.storageError}</p>}
    {view !== "lookup" && !progress && !error && <p role="status">{copy.loading}</p>}
    {view === "lesson" && <>
      <details><summary>{labels.curriculum}</summary>
        <ol>{catalog.lessons.map((item) => <li key={item.id}>
          <button type="button" disabled={!progress || pending} onClick={() => {
            setLessonId(item.id); setChoice(undefined);
          }}>{item.title}</button>
        </li>)}</ol>
      </details>
      {lesson.audio.status === "missing" && <p>{labels.audioMissing}</p>}
      {!session && <><p>{lesson.intro}</p><button type="button" disabled={!progress || pending} onClick={start}>{copy.start}</button></>}
      {lesson.introduces.map((id) => {
        const word = catalogWords.get(id);
        return word && <div key={id}>
          <details>
            <summary><span lang="zh-Hans">{word.hanzi}</span> · {labels.lookup}</summary>
            <p>{word.pinyin} · {word.meaning} · {word.hanViet}</p>
          </details>
          <CatalogReport lessonId={lesson.id} cardId={word.id} />
        </div>;
      })}
      {progress && session && question && <>
        <h2>{question.prompt}</h2>
        <div className="lesson-actions">{question.choices.map((item) => <button
          type="button" key={item.id} lang={hanzi.test(item.text) ? "zh-Hans" : undefined}
          aria-pressed={choice === item.id} disabled={choice !== undefined || pending} onClick={() => setChoice(item.id)}
        >{item.text}</button>)}</div>
        {choice !== undefined && <>
          <p role="status">{choice === question.answerId ? copy.correct : copy.retry} {question.choices.find(({ id }) => id === question.answerId)?.text}</p>
          <button type="button" disabled={pending}
            onClick={() => update(() => saveCatalogAction(progress.scope, lesson, question.id + ":" + choice))}>{copy.next}</button>
        </>}
      </>}
      {session?.status === "completed" && <>
        <p role="status">{labels.completed}</p>
        <h2>{labels.culture}</h2>
        <p>{lesson.culture.text}</p>
        <button type="button" disabled={pending} onClick={start}>{copy.restart}</button>
        <Link prefetch={false} href="/review">{vi.review.heading}</Link>
      </>}
    </>}
    {progress && view === "review" && (reviewWord && reviewLesson ? <>
      <p lang="zh-Hans">{reviewWord.hanzi}</p>
      {!revealed ? <button type="button" onClick={() => setRevealed(true)}>{copy.reveal}</button> : <>
        <p>{reviewWord.pinyin} · {reviewWord.meaning}</p>
        <div className="lesson-actions">
          {([["again", SrsRating.Again], ["hard", SrsRating.Hard], ["good", SrsRating.Good], ["easy", SrsRating.Easy]] as const)
            .map(([label, value]) => <button type="button" key={label} disabled={pending}
              onClick={() => update(() => rateCatalogCard(progress.scope, reviewLesson, reviewWord.id, value))}>{copy[label]}</button>)}
        </div>
      </>}
    </> : <p>{copy.reviewEmpty}</p>)}
    {progress && view === "progress" && <>
      <p>{copy.progressSource}</p>
      <dl><dt>{copy.lessonCompleted}</dt><dd>{progress.completed.length}</dd><dt>{copy.reviewCount}</dt><dd>{progress.reviews}</dd></dl>
    </>}
    {view === "lookup" && <>
      <label>{labels.lookup}<input value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      {lookup && !foundWords.length && <p role="status">{labels.noMatches}</p>}
      <ul>{foundWords.map((word) => <li key={word.id}>
        <span lang="zh-Hans">{word.hanzi}</span> · {word.pinyin} · {word.meaning} · {word.hanViet}
      </li>)}</ul>
    </>}
    <Link prefetch={false} className="home-action" href="/">{copy.exit}</Link>
  </section>;
}
