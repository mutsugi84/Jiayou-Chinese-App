# P1-021 · production browser check

- Environment: production build served at `http://127.0.0.1:3000/`.
- The app registered `/sw.js`; `jiayou-shell-v1` contained `/`, `/today`, `/offline`, and static Next.js assets referenced by those pages. It did not contain `/lesson` or lesson/pack content.
- With the browser offline, `/` and `/today` rendered from the shell cache. Navigating to `/lesson` displayed the localized offline page. Retrying while still offline kept the fallback; reconnecting and retrying loaded the actual `/lesson` route.
- Results: `todayCached: true`, `homeCached: true`, `offlineFallback: true`, `retryStillOffline: true`, `onlineRetry: true`.
- This verifies local production behavior only; it is not a G1 or multi-device acceptance result.
