import { answerInteraction, beginPractice, startLesson, type LessonSession } from "@jiayou/core/lesson-engine";
import type { createReviewCard, SrsRating } from "@jiayou/core/srs";
import type { StudyEvent } from "@jiayou/content-schema/study";
import { changePhase1, readPhase1 } from "@/platform/study-store";
import { catalogEvent, decodeCatalogEvent, type CatalogLesson } from "./catalog";

type Card = Extract<ReturnType<typeof createReviewCard>, { ok: true }>["value"];
type CatalogProgress = {
  active?: string;
  sessions: Record<string, LessonSession>;
  completed: string[];
  cards: Record<string, Card>;
  reviews: number;
  xp: number;
  credited: Record<string, string[]>;
  days: number[];
};
type EventLog = { events: StudyEvent[]; acknowledged: string[] };
const empty: EventLog = { events: [], acknowledged: [] };
const storageKey = (scope: string) => "phase1-catalog-events:1:" + scope;
const claimKey = "phase1-catalog-events:1:guest-claim";

async function replay(events: readonly StudyEvent[]): Promise<CatalogProgress> {
  const state: CatalogProgress = { sessions: {}, completed: [], cards: {}, reviews: 0, xp: 0, credited: {}, days: [] };
  const activity = new Set<number>();
  const sorted = [...events].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt) || a.id.localeCompare(b.id));
  for (const event of sorted) {
    const action = decodeCatalogEvent(event);
    if (!action) continue;
    const { lesson } = action;
    const now = new Date(event.occurredAt);
    if (action.kind === "start") {
      const result = startLesson(lesson.id, lesson.questions.map(({ id, type }) => ({ id, stage: type })));
      if (!result.ok) continue;
      const practice = beginPractice(result.value);
      if (!practice.ok) continue;
      state.active = lesson.id;
      state.sessions[lesson.id] = practice.value;
    } else if (action.kind === "answer") {
      const session = state.sessions[lesson.id];
      if (session?.currentInteractionId !== action.question.id) continue;
      const result = answerInteraction(session, action.choice === action.question.answerId);
      if (!result.ok) continue;
      state.active = lesson.id;
      state.sessions[lesson.id] = result.value;
      activity.add(studyDay(now));
      const credited = state.credited[lesson.id] ??= [];
      if (action.choice === action.question.answerId && !credited.includes(action.question.id)) {
        credited.push(action.question.id);
        state.xp += 10;
      }
      if (result.value.status === "completed" && !state.completed.includes(lesson.id)) {
        state.completed.push(lesson.id);
        for (const id of lesson.introduces) {
          if (state.cards[id]) continue;
          const { createReviewCard } = await import("@jiayou/core/srs");
          const card = createReviewCard(now);
          if (card.ok) state.cards[id] = card.value;
        }
      }
    } else {
      const current = state.cards[action.wordId];
      if (!current || current.due > now) continue;
      const { reviewCard } = await import("@jiayou/core/srs");
      const result = reviewCard(current, action.rating, now);
      if (!result.ok) continue;
      state.cards[action.wordId] = result.value.card;
      state.reviews++;
      activity.add(studyDay(now));
    }
  }
  state.days = [...activity].sort((a, b) => b - a);
  return state;
}

function studyDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

function streakFor(days: number[], today: number) {
  let previous = today;
  let streak = 0;
  let restUsed = false;
  for (const day of days) {
    const gap = previous - day;
    if (gap > 2 || (gap === 2 && restUsed)) break;
    if (gap === 2) restUsed = true;
    streak++;
    previous = day;
  }
  return streak;
}

async function readLog(scope: string) {
  return await readPhase1<EventLog>(storageKey(scope)) ?? empty;
}

async function merge(scope: string, events: readonly StudyEvent[], acknowledged: readonly string[] = []) {
  await changePhase1<EventLog>(storageKey(scope), (previous = empty) => ({
    events: [...new Map([...previous.events, ...events].map((event) => [event.id, event])).values()],
    acknowledged: [...new Set([...previous.acknowledged, ...acknowledged])],
  }));
}

const flushing = new Map<string, Promise<void>>();
export function flushCatalog(scope: string): Promise<void> {
  if (scope === "guest") return Promise.resolve();
  const existing = flushing.get(scope);
  if (existing) return existing;
  const task = (async () => {
    try {
      for (;;) {
        const { events, acknowledged } = await readLog(scope);
        const sent = new Set(acknowledged);
        const queue = events.filter(({ id }) => !sent.has(id)).slice(0, 50);
        if (!queue.length) return;
        const reply = await fetch("/api/study", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ scope, events: queue }), signal: AbortSignal.timeout(4000),
        });
        if (!reply.ok) return;
        const result: { accepted?: unknown } = await reply.json();
        const wanted = new Set(queue.map(({ id }) => id));
        const accepted = Array.isArray(result.accepted) ? result.accepted.filter((id): id is string =>
          typeof id === "string" && wanted.has(id)) : [];
        await merge(scope, [], accepted);
        if (accepted.length < queue.length) return;
      }
    } catch {
      // Preserve pending events locally for the next online attempt.
    }
  })();
  flushing.set(scope, task);
  void task.finally(() => flushing.delete(scope));
  return task;
}

async function validateServerEvents(events: unknown[]) {
  const { studyEventSchema } = await import("@jiayou/content-schema/study");
  return events.flatMap((event) => {
    const item = studyEventSchema.safeParse(event);
    return item.success && decodeCatalogEvent(item.data) ? [item.data] : [];
  });
}

async function discoverScope() {
  const response = await fetch("/api/study?phase1=1", {
    cache: "no-store", signal: AbortSignal.timeout(2500),
  }).catch(() => null);
  if (!response?.ok) return "guest";
  const value: { scope?: unknown; events?: unknown } = await response.json();
  if (typeof value.scope !== "string" || !/^[a-f\d-]{36}$/i.test(value.scope)) return "guest";
  const scope = value.scope;
  const events: unknown[] = Array.isArray(value.events) ? value.events : [];
  const server = events.length ? await validateServerEvents(events) : [];
  await merge(scope, server, server.map(({ id }) => id));
  const guest = await readLog("guest");
  if (guest.events.length) {
    await changePhase1<string>(claimKey, (current) => current ?? scope);
    if (await readPhase1<string>(claimKey) === scope) await merge(scope, guest.events);
  }
  void flushCatalog(scope);
  return scope;
}

export async function readCatalogProgress(scope?: string) {
  const current = scope ?? await discoverScope();
  const { events } = await readLog(current);
  const progress = await replay(events);
  const now = Date.now();
  return { ...progress, scope: current, streak: streakFor(progress.days, studyDay(new Date(now))), dueIds: Object.keys(progress.cards).filter((id) => progress.cards[id].due.getTime() <= now) };
}

export async function saveCatalogAction(scope: string, lesson: CatalogLesson, action: string) {
  const event = catalogEvent(lesson.id, action);
  if (!decodeCatalogEvent(event)) throw new Error("Invalid catalog action.");
  await merge(scope, [event]);
  void flushCatalog(scope);
  return readCatalogProgress(scope);
}

export function rateCatalogCard(scope: string, lesson: CatalogLesson, id: string, rating: SrsRating) {
  return saveCatalogAction(scope, lesson, "review-" + id + ":" + rating);
}
