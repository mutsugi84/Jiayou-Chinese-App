export type CommunityScope = "private" | "preview" | "public";

export function normalizeCommunityScope(scope: CommunityScope | string | undefined): CommunityScope {
  return scope === "preview" || scope === "public" ? scope : "private";
}

export function validateCommunityAction(input: {
  scope: CommunityScope;
  adultsOnly: boolean;
  childInvolved: boolean;
}): { ok: true } | { ok: false; reason: "public-sharing-disabled" | "children-must-not-be-matched" | "adults-only-required" } {
  if (input.childInvolved) return { ok: false, reason: "children-must-not-be-matched" };
  if (!input.adultsOnly) return { ok: false, reason: "adults-only-required" };
  if (input.scope === "public") return { ok: false, reason: "public-sharing-disabled" };
  return { ok: true };
}
