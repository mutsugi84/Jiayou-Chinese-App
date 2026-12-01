export type ContinueLesson = {
  id: string;
  updatedAt: number;
  sourceLabel: string;
};

export type ContinueReview = {
  id: string;
  dueAt: number;
  sourceLabel: string;
};

export type AvailableLesson = {
  id: string;
  order: number;
  sourceLabel: string;
};

export type ContinueInput = {
  now: number;
  inProgressLessons: readonly ContinueLesson[];
  reviews: readonly ContinueReview[];
  availableLessons: readonly AvailableLesson[];
};

export type ContinueAction =
  | { kind: "resume_lesson"; id: string; sourceLabel: string }
  | { kind: "review"; id: string; sourceLabel: string }
  | { kind: "start_lesson"; id: string; sourceLabel: string }
  | { kind: "none"; sourceLabel: null };

export type ContinueError = "invalid_input" | "invalid_candidate" | "duplicate_id";
export type ContinueResult =
  | { ok: true; value: ContinueAction }
  | { ok: false; error: ContinueError };

function failure(error: ContinueError): ContinueResult {
  return { ok: false, error };
}

function validIdAndSource(candidate: { id: unknown; sourceLabel: unknown }): boolean {
  return typeof candidate.id === "string" && candidate.id.trim() !== "" &&
    typeof candidate.sourceLabel === "string" && candidate.sourceLabel.trim() !== "";
}

function compareId(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function uniqueIds(candidates: readonly { id: string }[]): boolean {
  return new Set(candidates.map(({ id }) => id)).size === candidates.length;
}

function isValidInput(input: ContinueInput): boolean {
  return Number.isFinite(input.now) && input.now >= 0 &&
    Array.isArray(input.inProgressLessons) &&
    Array.isArray(input.reviews) &&
    Array.isArray(input.availableLessons);
}

export function selectContinueActivity(input: ContinueInput): ContinueResult {
  if (!input || !isValidInput(input)) return failure("invalid_input");

  const { inProgressLessons, reviews, availableLessons, now } = input;
  if (inProgressLessons.some((lesson) =>
    !lesson || !validIdAndSource(lesson) || !Number.isFinite(lesson.updatedAt) || lesson.updatedAt < 0
  )) return failure("invalid_candidate");
  if (reviews.some((review) =>
    !review || !validIdAndSource(review) || !Number.isFinite(review.dueAt) || review.dueAt < 0
  )) return failure("invalid_candidate");
  if (availableLessons.some((lesson) =>
    !lesson || !validIdAndSource(lesson) || !Number.isSafeInteger(lesson.order) || lesson.order < 0
  )) return failure("invalid_candidate");
  if (!uniqueIds(inProgressLessons) || !uniqueIds(reviews) || !uniqueIds(availableLessons)) {
    return failure("duplicate_id");
  }

  const resumable = [...inProgressLessons].sort((a, b) =>
    b.updatedAt - a.updatedAt || compareId(a.id, b.id)
  )[0];
  if (resumable) {
    return {
      ok: true,
      value: { kind: "resume_lesson", id: resumable.id, sourceLabel: resumable.sourceLabel },
    };
  }

  const dueReview = [...reviews]
    .filter((review) => review.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt || compareId(a.id, b.id))[0];
  if (dueReview) {
    return {
      ok: true,
      value: { kind: "review", id: dueReview.id, sourceLabel: dueReview.sourceLabel },
    };
  }

  const nextLesson = [...availableLessons].sort((a, b) =>
    a.order - b.order || compareId(a.id, b.id)
  )[0];
  if (nextLesson) {
    return {
      ok: true,
      value: { kind: "start_lesson", id: nextLesson.id, sourceLabel: nextLesson.sourceLabel },
    };
  }

  return { ok: true, value: { kind: "none", sourceLabel: null } };
}
