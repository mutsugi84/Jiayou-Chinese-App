# ADR-002 · axe-core accessibility audits

## Decision

Use pinned `axe-core@4.14.1` as a development-only dependency for local accessibility audits of the Phase 1 web routes.

## Rationale

P1-025 requires a reproducible axe scan with serious and moderate findings reported. axe-core is already present transitively in the lockfile through the accessibility lint tooling; pinning it directly makes the audit runner's dependency explicit and avoids relying on transitive resolution. The browser scan runs locally and adds no runtime application code or external service.

## Consequences

Update the root manifest and frozen lockfile. Keep the audit dependency out of the web runtime bundle. Re-run the scan when route markup changes.
