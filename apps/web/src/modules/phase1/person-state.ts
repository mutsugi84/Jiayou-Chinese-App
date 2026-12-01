import type { LessonSession } from "@jiayou/core/lesson-engine";
import { createReviewCard, reviewCard } from "@jiayou/core/srs";
import { changePhase1, readPhase1 } from "@/platform/study-store";

type ReviewCard = Extract<ReturnType<typeof createReviewCard>, { ok: true }>["value"];

type PersonProgress = {
  session: LessonSession;
  completed: boolean;
  card?: ReviewCard;
  reviews: number;
};

const key = "guest:person-draft:1";

export function readPersonProgress() {
  return readPhase1<PersonProgress>(key);
}

export async function readPersonActivity() {
  const progress = await readPersonProgress();
  return { progress, isDue: Boolean(progress?.card && progress.card.due.getTime() <= Date.now()) };
}

export function savePersonSession(session: LessonSession) {
  return changePhase1<PersonProgress>(key, (previous) => {
    const created = session.status === "completed" && !previous?.card
      ? createReviewCard(new Date())
      : undefined;
    return {
      session,
      completed: previous?.completed === true || session.status === "completed",
      card: previous?.card ?? (created?.ok ? created.value : undefined),
      reviews: previous?.reviews ?? 0,
    };
  });
}

export function ratePersonCard(rating: Parameters<typeof reviewCard>[1]) {
  return changePhase1<PersonProgress | undefined>(key, (progress) => {
    const now = new Date();
    if (!progress?.card || progress.card.due > now) return progress;
    const result = reviewCard(progress.card, rating, now);
    return result.ok ? { ...progress, card: result.value.card, reviews: progress.reviews + 1 } : progress;
  });
}
