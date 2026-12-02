"use client";

import { previewIntervals, createReviewCard } from "@jiayou/core/srs";
import { buildQueue, cardKey, cardKinds, studyDayNumber, type CardKind } from "@jiayou/core/vocab-review";
import { EmptyState } from "@jiayou/ui/experience";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CardFace } from "./card-face";
import { intervalLabel } from "./format";
import { loadSenses } from "./senses-api";
import { useStrokeChars } from "./strokes-client";
import type { CustomSense, Sense } from "./types";
import { useVocab } from "./use-vocab";
import t from "./vocab.vi.json";

const none = { status: "missing" } as const;

export function customToSense(card: CustomSense): Sense {
  const example = { hanzi: card.example?.trim() || card.hanzi, pinyin: card.example ? "" : card.pinyin, vietnamese: card.example ? "" : card.meaning, audio: none, difficulty: 1, source: "Người học", license: "Của người học" };
  return {
    senseId: card.id, headword: card.hanzi, pinyin: card.pinyin, pinyinNumeric: "", audio: { normal: none }, posTag: "other",
    meaningVi: card.meaning, level: t.decks.custom, topics: ["custom"], collocations: [], chunks: [], examples: [example],
    source: "Người học", license: "Của người học", status: "draft", version: 1,
  };
}

const ratingKeys = [["again", 1], ["hard", 2], ["good", 3], ["easy", 4]] as const;

export function ReviewSession({ limit }: { limit?: number }) {
  const { state, error, act, reload } = useVocab();
  const strokeChars = useStrokeChars();
  const [senses, setSenses] = useState<Map<string, Sense>>(new Map());
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [done, setDone] = useState(0);
  const [pending, setPending] = useState(false);
  const [last, setLast] = useState<{ eventId: string; senseId: string } | null>(null);
  const [canSpeak, setCanSpeak] = useState(false);

  useEffect(() => { queueMicrotask(() => setCanSpeak("speechSynthesis" in window)); }, []);

  const savedIds = state ? Object.keys(state.progress.saved) : [];
  const savedKey = savedIds.join(",");
  useEffect(() => {
    if (!state) return;
    let active = true;
    const official = savedKey.split(",").filter((id) => id && !id.startsWith("custom-"));
    void loadSenses(official).then((map) => {
      if (!active) return;
      const merged = new Map(map);
      for (const card of state.custom) merged.set(card.id, customToSense(card));
      setSenses(merged);
      setLoading(false);
    });
    return () => { active = false; };
    // Chỉ tải lại khi tập mục từ hoặc thẻ tự thêm đổi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedKey, state?.custom]);

  const kindsFor = useCallback((senseId: string): CardKind[] => {
    const sense = senses.get(senseId);
    if (!sense || !state) return [];
    const wanted = new Set(state.prefs.kinds);
    const hanChars = [...sense.headword].filter((char) => /\p{Script=Han}/u.test(char));
    const available: Record<CardKind, boolean> = {
      recognize: true,
      listen: canSpeak || sense.audio.normal.status === "available",
      recall: true,
      cloze: sense.examples.some((example) => example.hanzi.includes(sense.headword) && example.hanzi !== sense.headword),
      collocation: sense.collocations.some((item) => item.hanzi.includes(sense.headword)),
      speak: true,
      write: hanChars.length > 0 && hanChars.length <= 2 && hanChars.every((char) => strokeChars.has(char)),
    };
    return cardKinds.filter((kind) => wanted.has(kind) && available[kind]);
  }, [senses, state, canSpeak, strokeChars]);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const plan = useMemo(() => {
    if (!state || !now || loading) return undefined;
    const today = state.progress.daily[studyDayNumber(now, now.getTimezoneOffset())] ?? { new: 0, review: 0 };
    return buildQueue({
      cards: state.progress.cards,
      saved: Object.entries(state.progress.saved).map(([senseId, item]) => ({ senseId, ...item })),
      kindsFor, now,
      options: { newLimit: state.prefs.newLimit, reviewLimit: state.prefs.reviewLimit, today },
    });
  }, [state, kindsFor, loading, now]);

  const queue = plan?.queue.filter((card) => !seen.has(card.senseId)) ?? [];
  const current = limit !== undefined && done >= limit ? undefined : queue[0];
  const sense = current ? senses.get(current.senseId) : undefined;
  const card = current && state ? state.progress.cards[cardKey(current.senseId, current.kind)] : undefined;

  const intervals = useMemo(() => {
    if (!current || !now) return undefined;
    const base = card ?? (() => { const created = createReviewCard(now); return created.ok ? created.value : undefined; })();
    if (!base) return undefined;
    const preview = previewIntervals(base, now);
    return preview.ok ? preview.value : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.senseId, current?.kind, card, now]);

  const rate = useCallback(async (rating: 1 | 2 | 3 | 4) => {
    if (!current || pending) return;
    setPending(true);
    const next = await act({ kind: "rate", senseId: current.senseId, card: current.kind, rating });
    const eventId = next?.progress.lastRate?.id;
    if (eventId) setLast({ eventId, senseId: current.senseId });
    setSeen((previous) => new Set(previous).add(current.senseId));
    setDone((count) => count + 1);
    setRevealed(false);
    setPending(false);
  }, [current, pending, act]);

  const undo = useCallback(async () => {
    if (!last || pending) return;
    setPending(true);
    await act({ kind: "undo", target: last.eventId });
    setSeen((previous) => { const next = new Set(previous); next.delete(last.senseId); return next; });
    setDone((count) => Math.max(0, count - 1));
    setLast(null);
    setRevealed(false);
    setPending(false);
  }, [last, pending, act]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === " " && !revealed && current) { event.preventDefault(); setRevealed(true); }
      else if (revealed && ["1", "2", "3", "4"].includes(event.key)) { event.preventDefault(); void rate(Number(event.key) as 1 | 2 | 3 | 4); }
      else if (event.key.toLowerCase() === "u" && last) { event.preventDefault(); void undo(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, current, last, rate, undo]);

  if (error && !state) {
    return <section className="card" role="alert"><p>{t.review.error}</p><button type="button" onClick={() => void reload()}>{t.review.retry}</button></section>;
  }
  if (!state || loading) return <section className="card" aria-busy="true"><p role="status">{t.review.loading}</p></section>;

  if (savedIds.length === 0) {
    return <section className="card review-session">
      <h1>{t.review.title}</h1>
      <EmptyState>{t.review.noCards}</EmptyState>
      <Link prefetch={false} className="home-action home-action-primary" href="/bo-the"><strong>{t.review.pickWords}</strong></Link>
    </section>;
  }

  if (!current || !sense) {
    const upcoming = Object.values(state.progress.cards).map((item) => item.due.getTime()).filter((time) => time > now.getTime()).sort((a, b) => a - b)[0];
    return <section className="card review-session" aria-live="polite">
      <h1>{done > 0 ? t.review.finished : t.review.nothingDue}</h1>
      {done > 0 && <p>{t.review.doneCount.replace("{n}", String(done))}</p>}
      {plan && plan.deferredReviews > 0 && <p className="note">{t.review.split.replace("{n}", String(plan.deferredReviews))}</p>}
      {plan && plan.deferredNew > 0 && <p className="note">{t.review.newLimit.replace("{n}", String(plan.deferredNew))}</p>}
      {upcoming && <p className="muted">{t.review.nextDue.replace("{when}", intervalLabel(upcoming - now.getTime()))}</p>}
      {last && <button type="button" data-variant="secondary" onClick={() => void undo()}>{t.review.undo}</button>}
      <p><Link prefetch={false} href="/">{t.review.home}</Link> · <Link prefetch={false} href="/bo-the">{t.review.toDecks}</Link></p>
    </section>;
  }

  const remaining = Math.min(queue.length, limit !== undefined ? Math.max(0, limit - done) : queue.length);
  return <section className="card review-session" aria-labelledby="review-title">
    <h1 id="review-title" className="sr-only">{t.review.title}</h1>
    <p className="session-progress" role="status">{t.review.progress.replace("{done}", String(done)).replace("{left}", String(remaining))}</p>
    {plan && plan.deferredReviews > 0 && <p className="note">{t.review.split.replace("{n}", String(plan.deferredReviews))}</p>}
    <div className="card-surface">
      <CardFace key={current.senseId + current.kind} sense={sense} kind={current.kind} revealed={revealed} reps={card?.reps ?? 0} />
      <small className="muted">{current.isNew ? t.review.newCard : t.review.dueCard}</small>
    </div>
    {!revealed
      ? <button type="button" className="reveal-btn" data-variant="primary" onClick={() => setRevealed(true)}>{t.review.showAnswer} <kbd>Space</kbd></button>
      : <div className="rating-row" role="group" aria-label={t.review.rateGroup}>
        {ratingKeys.map(([key, value]) => <button key={key} type="button" data-rating={key} disabled={pending} title={t.rating[key].hint}
          onClick={() => void rate(value)}>
          <strong>{t.rating[key].label}</strong>
          <small>{intervals ? intervalLabel(intervals[value].getTime() - now.getTime()) : ""}</small>
          <kbd aria-hidden="true">{value}</kbd>
        </button>)}
      </div>}
    <div className="session-tools">
      {last && <button type="button" data-variant="quiet" disabled={pending} onClick={() => void undo()}>{t.review.undo} <kbd>U</kbd></button>}
      {!current.senseId.startsWith("custom-") && <Link prefetch={false} href={"/tu/" + current.senseId} className="muted">{t.review.openWord}</Link>}
    </div>
    <p className="muted">{t.review.tip}</p>
  </section>;
}
