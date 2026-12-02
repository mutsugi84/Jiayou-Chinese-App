export type KidsConsentInput = { guardianConfirmed: boolean; ageBandConfirmed: boolean; dataMinimized: boolean };

export function kidsModeEnabled(env: Readonly<Record<string, string | undefined>>): boolean {
  return env.JIAYOU_KIDS_MODE === "1" && env.JIAYOU_KIDS_LEGAL_APPROVED === "1";
}

export function validateParentConsent(input: KidsConsentInput): { ok: true } | { ok: false; reasons: readonly string[] } {
  const reasons = [
    !input.guardianConfirmed ? "guardian" : null,
    !input.ageBandConfirmed ? "age-band" : null,
    !input.dataMinimized ? "data-minimized" : null,
  ].filter((reason): reason is "guardian" | "age-band" | "data-minimized" => reason !== null);
  return reasons.length ? { ok: false, reasons } : { ok: true };
}
