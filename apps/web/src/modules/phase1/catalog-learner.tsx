"use client";

import { AnswerOption, CelebrationOverlay, EmptyState, FeedbackSheet, HanziBlock, LessonNode, LevelChip, ProgressBar, QuestionCard, XpBadge } from "@jiayou/ui/experience";
import { Mascot } from "@jiayou/ui/mascot";
import { playTick } from "@/ui/tick";

import Link from "next/link";
import { useEffect, useState } from "react";
import vi from "@/i18n/vi.json";
import { catalog, catalogWords } from "./catalog";
import { flushCatalog, rateCatalogCard, readCatalogProgress, saveCatalogAction } from "./catalog-state";
import copy from "./person-lesson.vi.json";
import { CatalogReport } from "./catalog-report";
import { recordStudyMetric } from "./local-analytics";

const labels = vi.phase1;
const hanzi = /\p{Script=Han}/u;

export function CatalogLearner({ view, showMap = false }: { view: "lesson" | "review" | "progress" | "lookup"; showMap?: boolean }) {
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof readCatalogProgress>>>();
  const [lessonId, setLessonId] = useState<string>();
  const [combo, setCombo] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [choice, setChoice] = useState<string>();
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (view === "lookup") {
      // Ô tra từ ở trang chủ gửi /lookup?q=…; đọc ở client để trang giữ nguyên dạng tĩnh.
      const initial = new URLSearchParams(window.location.search).get("q");
      if (initial) queueMicrotask(() => setQuery(initial.slice(0, 60)));
      return;
    }
    let active = true;
    let scope: string | undefined;
    readCatalogProgress().then((value) => {
      if (!active) return;
      scope = value.scope;
      setProgress(value);
      setPlaying(!showMap && Boolean(value.active && !value.completed.includes(value.active)));
      setLessonId(value.active && !value.completed.includes(value.active) ? value.active : undefined);
    }).catch(() => { if (active) setError(true); });
    const onOnline = () => { if (scope) void flushCatalog(scope); };
    window.addEventListener("online", onOnline);
    return () => { active = false; window.removeEventListener("online", onOnline); };
  }, [view, showMap]);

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
    setPlaying(true);
    setCombo(0);
    setLessonId(lesson.id);
    if (session?.status === "in_progress") {
      void import("@jiayou/core/srs").catch(() => {});
      return;
    }
    void update(async () => {
      await import("@jiayou/core/srs");
      return saveCatalogAction(progress.scope, lesson, "start");
    });
  }

  return <section className="card lesson-empty" data-playing={view === "lesson" && playing && session?.status !== "completed"}>
    <p className="eyebrow">{labels.experimental}</p>
    <h1>{view === "lesson" ? lesson.title : vi[view].heading}</h1>
    {error && <p role="alert">{copy.storageError}</p>}
    {view !== "lookup" && !progress && !error && <p role="status">{copy.loading}</p>}
    {view === "lesson" && <>
      {!playing && <div className="lesson-map">
        <LevelChip level={catalog.lessons.indexOf(lesson) < 6 ? "Pinyin" : "HSK 1"}/>
        <p>{lesson.intro}</p>
        <button type="button" disabled={!progress || pending} onClick={start}>{session?.status === "in_progress" ? "Tiếp tục" : copy.start}</button>
        <details open={showMap || undefined}><summary>{labels.curriculum}</summary>
          <ol>{catalog.lessons.map((item, index) => {
            const selected = item.id === lesson.id;
            const completed = progress?.completed.includes(item.id);
            const mastered = completed && progress?.credited[item.id]?.length === item.questions.length;
            return <li key={item.id}>
              <LessonNode status={selected ? "active" : mastered ? "gold" : completed ? "done" : "ready"} disabled={!progress || pending} onClick={() => {
                setLessonId(item.id); setChoice(undefined);
              }}>{mastered ? "★ " : completed ? "✓ " : ""}{index < 6 ? "Pinyin" : "HSK 1"} · {item.title}</LessonNode>
              {selected && <Mascot state="focus"/>}
            </li>;
          })}</ol>
        </details>
      </div>}
      {playing && progress && session && question && <QuestionCard>
        <ProgressBar label="Tiến độ bài học" value={Math.max(1, lesson.questions.indexOf(question) + 1)} max={lesson.questions.length}/>
        {combo > 1 && <p className="combo-label">{combo} câu đúng liên tiếp <progress value={Math.min(combo, 8)} max={8} aria-label="Chuỗi câu đúng"/></p>}
        <h2>{question.prompt}</h2>
        <div className="lesson-actions">{question.choices.map((item) => <AnswerOption state={choice === item.id ? choice === question.answerId ? "correct" : "retry" : choice ? "selected" : "ready"}
          type="button" key={item.id} lang={hanzi.test(item.text) ? "zh-Hans" : undefined}
          aria-pressed={choice === item.id} disabled={choice !== undefined || pending} onClick={() => { setChoice(item.id); setCombo(item.id === question.answerId ? combo + 1 : 0); playTick(); }}
        >{hanzi.test(item.text) ? <HanziBlock>{item.text}</HanziBlock> : item.text}</AnswerOption>)}</div>
        {choice !== undefined && <FeedbackSheet correct={choice === question.answerId}>
          <p role="status">{choice === question.answerId ? copy.correct : copy.retry} {question.choices.find(({ id }) => id === question.answerId)?.text}</p>
          {choice === question.answerId && !progress.credited[lesson.id]?.includes(question.id) && <span className="ui-chip xp">+10 XP</span>}
          <button type="button" disabled={pending}
            onClick={() => update(() => saveCatalogAction(progress.scope, lesson, question.id + ":" + choice))}>{copy.next}</button>
        </FeedbackSheet>}
      </QuestionCard>}
      <div className="lesson-materials">
      {lesson.audio.status === "missing" && <p>{labels.audioMissing}</p>}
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
      </div>
      {playing && session?.status === "completed" && <div className="celebration-card">
        <CelebrationOverlay/><Mascot state="cheer"/><XpBadge value={(progress?.credited[lesson.id]?.length ?? 0) * 10}/>
        <p>Cậu vừa học được {lesson.introduces.map((id) => catalogWords.get(id)?.hanzi).join(" · ")}.</p>
        <p role="status">{labels.completed}</p>
        <h2>{labels.culture}</h2>
        <p>{lesson.culture.text}</p>
        <button type="button" disabled={pending} onClick={start}>{copy.restart}</button>
        <Link prefetch={false} href="/review">{vi.review.heading}</Link>
        <button type="button" onClick={() => { setPlaying(false); setLessonId(undefined); }}>{copy.next}</button>
      </div>}
    </>}
    {progress && view === "review" && (reviewWord && reviewLesson ? <>
      <p lang="zh-Hans">{reviewWord.hanzi}</p>
      {!revealed ? <button type="button" onClick={() => setRevealed(true)}>{copy.reveal}</button> : <>
        <p>{reviewWord.pinyin} · {reviewWord.meaning}</p>
        <div className="lesson-actions">
          {([["again", 1], ["hard", 2], ["good", 3], ["easy", 4]] as const)
            .map(([label, value]) => <button type="button" key={label} disabled={pending}
              onClick={() => update(() => rateCatalogCard(progress.scope, reviewLesson, reviewWord.id, value))}>{copy[label]}</button>)}
        </div>
      </>}
    </> : <EmptyState>{copy.reviewEmpty}</EmptyState>)}
    {progress && view === "progress" && <>
      {Object.keys(progress.cards).length >= 10 && <div className="study-badges"><Mascot state="cheer"/><LevelChip level="Đã mở 10 thẻ ôn"/></div>}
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
    <Link prefetch={false} className="home-action" href="/" onClick={(event) => {
      if (view === "lesson" && playing && session?.status !== "completed" && !window.confirm("Về trang chủ? Tiến độ đã làm vẫn được giữ.")) event.preventDefault();
    }}>{copy.exit}</Link>
  </section>;
}
