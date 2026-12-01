"use client";
import { Toast } from "@jiayou/ui/experience";

import Link from "next/link";
import { useState } from "react";
import vi from "@/i18n/vi.json";
import { recordStudyMetric } from "./local-analytics";

const labels = vi.phase1;

export function CatalogReport({ lessonId, cardId }: { lessonId: string; cardId: string }) {
  const [state, setState] = useState<"initial" | "pending" | "done" | "auth" | "error">("initial");
  async function report(form: FormData) {
    setState("pending");
    try {
      const response = await fetch("/api/phase1/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, cardId, description: form.get("description") ?? "" }),
      });
      if (response.ok) recordStudyMetric("report");
      setState(response.ok ? "done" : response.status === 401 ? "auth" : "error");
    } catch { setState("error"); }
  }
  return <details>
    <summary>{labels.report}</summary>
    <form action={report}>
      <label>{labels.reportDescription}<textarea name="description" maxLength={500} /></label>
      <button type="submit" disabled={state === "pending" || state === "done"}>{labels.reportSend}</button>
    </form>
    {state === "done" && <Toast>{labels.reportSent}</Toast>}
    {state === "error" && <p role="alert">{labels.reportError}</p>}
    {state === "auth" && <Link prefetch={false} href="/tai-khoan">{labels.reportLogin}</Link>}
  </details>;
}
