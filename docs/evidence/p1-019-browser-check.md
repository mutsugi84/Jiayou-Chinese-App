# P1-019 browser check

- Environment: production build served locally at `http://127.0.0.1:3000/`.
- Action: toggled the browser context offline, then restored online.
- Result: the localized offline notice became visible while offline (`offlineVisible: true`) and disappeared after reconnecting (`recoversOnline: true`).
- This verifies the shared offline notice only; it is not evidence that lesson/review data works offline or that the P1-021 app-shell requirements are met.
