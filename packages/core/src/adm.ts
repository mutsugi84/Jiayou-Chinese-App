export type RevisionDraft = { id: string; revision: number; validator: boolean; rights: boolean; review: boolean };
export function publishRevision(draft: RevisionDraft): { ok: true; revision: number } | { ok: false; reason: "validator" | "rights" | "review" } {
  if (!draft.validator) return { ok: false, reason: "validator" };
  if (!draft.rights) return { ok: false, reason: "rights" };
  if (!draft.review) return { ok: false, reason: "review" };
  return { ok: true, revision: draft.revision };
}
export function rollbackRevision(current: { revision: number }, targetRevision: number): { revision: number } {
  if (!Number.isInteger(targetRevision) || targetRevision < 1) throw new Error("Invalid target revision.");
  if (targetRevision >= current.revision) throw new Error("Rollback target must be older.");
  return { revision: targetRevision };
}
export function addAudit(audit: readonly { actor: string; action: string; target: string; revision: string }[], actor: string, action: string, target: string, revision: string) {
  return [...audit, { actor, action, target, revision }];
}
