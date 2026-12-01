# ADR-003: Local Lighthouse CI performance budgets

- Status: Accepted
- Date: 2026-12-01
- Task: P1-027

## Context

Phase 1 requires repeatable production-build performance checks for LCP, INP, CLS, and JavaScript transfer size. The workspace has no Lighthouse tooling or existing CI configuration. Performance reports may contain local URLs and should not be uploaded to a third party.

## Decision

- Add the pinned dev dependency `@lhci/cli@0.14.0` (Lighthouse 12.1.0), compatible with the project's Node 22.15 runtime, and run it against the local production server.
- Keep Lighthouse collection and reports local; do not configure an upload target, remote server, token, or API key.
- Enforce LCP <= 2500 ms, CLS <= 0.1, and JavaScript transfer size <= 170,000 bytes with Lighthouse CI assertions.
- Lighthouse navigation runs do not measure field INP. Measure a documented synthetic interaction separately from browser `PerformanceEventTiming` and enforce the same 200 ms ceiling; do not present that lab sample as field data.
- Use an installed Chrome-compatible browser via `CHROME_PATH` (Edge on the current Windows environment).
- Run on loopback. Set `JIAYOU_LIGHTHOUSE_PORT` if port 3100 is occupied. The runner checks the port before launch and stores each run under its own `.lighthouseci/p1-027-*` directory.

## Consequences

- CI uses local production builds and can fail on lab metric regressions.
- Three Lighthouse runs reduce single-run noise; results remain local and are not committed.
- Synthetic INP is a limited lab sample and must not be reported as verified real-user INP.
- Browsers are supplied by the environment; the repository does not download a browser binary.
