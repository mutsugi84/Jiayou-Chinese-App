export type PlanBlock = { label: string; minutes: number };

export function buildPlan<Goal extends string>(
  goal: Goal,
  minutes: number,
  lesson: { title: string; explanations: Record<Goal, string>; blocks: readonly PlanBlock[] },
) {
  return {
    title: lesson.title,
    minutes,
    explanation: lesson.explanations[goal],
    blocks: lesson.blocks.map((block) => ({ ...block })),
  };
}

export function reviewAfter(previousRounds: number, remembered: boolean, now: number) {
  const rounds = remembered ? previousRounds + 1 : 0;
  const minutes = remembered ? 1440 * 2 ** Math.min(4, rounds - 1) : 10;
  return { rounds, dueAt: now + minutes * 60_000 };
}
