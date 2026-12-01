"use client";

import { useState } from "react";
import { readPersonProgress } from "./person-state";
import copy from "./person-lesson.vi.json";

export function ImportProgress({ scope }: { scope: string }) {
  const [status, setStatus] = useState<"empty" | "done" | "error" | "busy">();
  async function importProgress() {
    setStatus("busy");
    try {
      const progress = await readPersonProgress();
      if (!progress) {
        setStatus("empty");
        return;
      }
      const { session, completed } = progress;
      const step = session.stage === "intro" ? 0 :
        Math.min(8, session.interactions.length - session.remainingInteractionIds.length);
      const response = await fetch("/api/phase1/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, step, completed }),
      });
      setStatus(response.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  return <div>
    <button type="button" disabled={status === "busy"} onClick={importProgress}>{copy.importButton}</button>
    {status && status !== "busy" && <p role={status === "error" ? "alert" : "status"}>{copy.importStatus[status]}</p>}
  </div>;
}
