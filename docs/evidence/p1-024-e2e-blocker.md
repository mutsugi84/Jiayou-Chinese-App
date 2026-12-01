# P1-024 · E2E blocker evidence

**Status: BLOCKED for the required eight specified journeys.**

The approved baseline does not contain the referenced Master Prompt v3.0 or section 12.4, so the exact eight journeys cannot be established. The active Phase 1 lesson, review, and lookup routes are empty states, so their intended interactive flows are not available to test.

The [project manifest](../../package.json) does not declare Playwright. The [baseline ADR](../adr/001-baseline.md) says to evaluate Playwright when expanding browser coverage; the existing [G2 browser test](../../tests/g2-browser.mjs) uses Edge DevTools directly and exercises the G2 demo, not the Phase 1 journeys. Adding a new test dependency before the exact acceptance journeys are available would not prove the requested scope.

No Phase 1 AI integration exists in the active app routes, so there is no AI provider/runtime toggle to exercise. No G2 scenarios were relabeled as Phase 1, and no placeholder journeys were fabricated.

Unblock when section 12.4 (or its eight journey definitions) and the approved AI-off test behavior are present in the baseline. Then add the approved Playwright setup under an ADR and run the actual journeys.
