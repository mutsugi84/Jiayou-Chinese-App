export const LESSON_MIN_INTERACTIONS = 8;
export const LESSON_MAX_INTERACTIONS = 16;
export const MAX_CONSOLIDATION_RETRIES = 2;

export type PracticeStage = "recognition" | "recall" | "use";
export type LessonStage = "intro" | PracticeStage | "consolidation" | "summary";

export type LessonInteraction = {
  id: string;
  stage: PracticeStage;
};

type ReviewItem = {
  id: string;
  retries: number;
};

export type LessonSession = {
  lessonId: string;
  interactions: readonly LessonInteraction[];
  remainingInteractionIds: readonly string[];
  reviewQueue: readonly ReviewItem[];
  currentInteractionId: string | null;
  currentRetries: number;
  stage: LessonStage;
  status: "in_progress" | "completed";
};

export type LessonError =
  | "invalid_lesson_id"
  | "invalid_interaction_count"
  | "invalid_interaction"
  | "duplicate_interaction_id"
  | "interaction_order_invalid"
  | "lesson_not_started"
  | "lesson_complete"
  | "no_active_interaction"
  | "invalid_session"
  | "invalid_answer";

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: LessonError };

const STAGE_ORDER: readonly PracticeStage[] = ["recognition", "recall", "use"];

function failure<T>(error: LessonError): Result<T> {
  return { ok: false, error };
}

function stageFor(id: string, interactions: readonly LessonInteraction[]): PracticeStage | undefined {
  return interactions.find((interaction) => interaction.id === id)?.stage;
}

function nextReviewOrSummary(session: LessonSession): LessonSession {
  const [next, ...reviewQueue] = session.reviewQueue;
  if (next) {
    return {
      ...session,
      reviewQueue,
      currentInteractionId: next.id,
      currentRetries: next.retries,
      stage: "consolidation",
    };
  }

  return {
    ...session,
    currentInteractionId: null,
    currentRetries: 0,
    stage: "summary",
    status: "completed",
  };
}

function nextOriginalOrReview(session: LessonSession): Result<LessonSession> {
  const [nextId, ...remainingInteractionIds] = session.remainingInteractionIds;
  if (nextId) {
    const stage = stageFor(nextId, session.interactions);
    if (!stage) return failure("invalid_session");
    return {
      ok: true,
      value: {
        ...session,
        remainingInteractionIds,
        currentInteractionId: nextId,
        currentRetries: 0,
        stage,
      },
    };
  }

  return { ok: true, value: nextReviewOrSummary(session) };
}

export function startLesson(
  lessonId: string,
  interactions: readonly LessonInteraction[],
): Result<LessonSession> {
  if (typeof lessonId !== "string" || lessonId.trim() === "") return failure("invalid_lesson_id");
  if (!Array.isArray(interactions) || interactions.length < LESSON_MIN_INTERACTIONS ||
      interactions.length > LESSON_MAX_INTERACTIONS) {
    return failure("invalid_interaction_count");
  }

  const ids = new Set<string>();
  let previousStage = -1;
  const copiedInteractions: LessonInteraction[] = [];

  for (const interaction of interactions) {
    if (!interaction || typeof interaction.id !== "string" || interaction.id.trim() === "" ||
        !STAGE_ORDER.includes(interaction.stage)) {
      return failure("invalid_interaction");
    }
    if (ids.has(interaction.id)) return failure("duplicate_interaction_id");

    const stageIndex = STAGE_ORDER.indexOf(interaction.stage);
    if (stageIndex < previousStage) return failure("interaction_order_invalid");
    previousStage = stageIndex;
    ids.add(interaction.id);
    copiedInteractions.push({ id: interaction.id, stage: interaction.stage });
  }

  return {
    ok: true,
    value: {
      lessonId: lessonId.trim(),
      interactions: copiedInteractions,
      remainingInteractionIds: copiedInteractions.map(({ id }) => id),
      reviewQueue: [],
      currentInteractionId: null,
      currentRetries: 0,
      stage: "intro",
      status: "in_progress",
    },
  };
}

export function beginPractice(session: LessonSession): Result<LessonSession> {
  if (session.status === "completed") return failure("lesson_complete");
  if (session.stage !== "intro") return failure("lesson_not_started");
  return nextOriginalOrReview(session);
}

export function answerInteraction(session: LessonSession, correct: boolean): Result<LessonSession> {
  if (typeof correct !== "boolean") return failure("invalid_answer");
  if (session.status === "completed") return failure("lesson_complete");
  if (session.stage === "intro") return failure("lesson_not_started");
  if (!session.currentInteractionId) return failure("no_active_interaction");
  if (!stageFor(session.currentInteractionId, session.interactions)) return failure("invalid_session");

  if (session.stage === "consolidation") {
    const reviewQueue = !correct && session.currentRetries < MAX_CONSOLIDATION_RETRIES
      ? [...session.reviewQueue, { id: session.currentInteractionId, retries: session.currentRetries + 1 }]
      : [...session.reviewQueue];
    return { ok: true, value: nextReviewOrSummary({ ...session, reviewQueue }) };
  }

  if ((session.stage !== "recognition" && session.stage !== "recall" && session.stage !== "use") ||
      stageFor(session.currentInteractionId, session.interactions) !== session.stage) {
    return failure("invalid_session");
  }

  const reviewQueue = correct
    ? [...session.reviewQueue]
    : [...session.reviewQueue, { id: session.currentInteractionId, retries: 0 }];
  return nextOriginalOrReview({ ...session, reviewQueue });
}
