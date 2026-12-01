# P1-025 · keyboard and reflow check

- Production local app at `http://127.0.0.1:3000/`.
- Keyboard: Tab reached the skip link first and it was visible. Enter moved focus to `main`. Subsequent tab stops were the brand, Today, Progress, Account, and Preferences; Enter opened Preferences and Tab reached the first select.
- Reflow-width emulation: at configured viewport widths 640px and 320px, the browser reported logical widths 426px and 213px; document/client widths were 416/416px and 203/203px, with no overflowing elements. The browser tool did not expose its browser-chrome zoom control, so these are narrow-viewport checks, not a direct 200%/400% zoom-slider verification.
