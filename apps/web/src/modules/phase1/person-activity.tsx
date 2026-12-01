"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SrsRating } from "@jiayou/core/srs";
import { ratePersonCard, readPersonActivity } from "./person-state";
import copy from "./person-lesson.vi.json";
import vi from "@/i18n/vi.json";

export function PersonActivity({ review }: { review: boolean }) {
  const [activity, setActivity] = useState<Awaited<ReturnType<typeof readPersonActivity>>>();
  const [error, setError] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    readPersonActivity().then((value) => {
      if (!active) return;
      setActivity(value);
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, []);

  async function rate(rating: Parameters<typeof ratePersonCard>[0]) {
    setSaving(true);
    try {
      await ratePersonCard(rating);
      setActivity(await readPersonActivity());
      setRevealed(false);
      setError(false);
    } catch {
      setError(true);
    } finally { setSaving(false); }
  }

  const { progress, isDue } = activity ?? {};
  return <section className="card lesson-empty">
    <p className="eyebrow">{copy.status}</p>
    <h1>{review ? vi.review.heading : vi.progress.heading}</h1>
    <p>{copy.progressSource}</p>
    {error && <p role="alert">{copy.storageError}</p>}
    {!activity && !error && <p role="status">{copy.loading}</p>}
    {activity && !review && <dl>
      <dt>{copy.lessonCompleted}</dt><dd>{progress?.completed ? 1 : 0}</dd>
      <dt>{copy.reviewCount}</dt><dd>{progress?.reviews ?? 0}</dd>
    </dl>}
    {activity && review && !isDue && <p>{copy.reviewEmpty}</p>}
    {activity && review && isDue && <>
      <p>{copy.reviewPrompt}</p>
      {revealed ? <>
        <p>{copy.meaning}</p>
        <div className="lesson-actions">
          {([["again", SrsRating.Again], ["hard", SrsRating.Hard], ["good", SrsRating.Good], ["easy", SrsRating.Easy]] as const)
            .map(([label, rating]) => <button key={label} type="button" disabled={saving} onClick={() => rate(rating)}>{copy[label]}</button>)}
        </div>
      </> : <button type="button" onClick={() => setRevealed(true)}>{copy.reveal}</button>}
    </>}
    <Link className="home-action" href="/">{copy.exit}</Link>
  </section>;
}
