"use client";

import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";
import { analyticsEnabled, setAnalyticsEnabled } from "./local-analytics";

export function AnalyticsPreference() {
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => { queueMicrotask(() => setEnabled(analyticsEnabled())); }, []);
  return <div>
    <label><input type="checkbox" checked={enabled} onChange={(event) => {
      try {
        setAnalyticsEnabled(event.target.checked);
        setEnabled(event.target.checked);
        setFailed(false);
      } catch { setFailed(true); }
    }} />{copy.phase1.analyticsLabel}</label>
    <p>{copy.phase1.analyticsHelp}</p>
    {failed && <p role="alert">{copy.preferences.writeError}</p>}
  </div>;
}
