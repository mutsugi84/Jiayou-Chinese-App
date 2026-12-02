"use client";

import { useState } from "react";
import copy from "@/i18n/vi.json";
import { validateParentConsent } from "@jiayou/core/kids-mode";

export function KidsPage({ enabled }: { enabled: boolean }) {
  const [guardian, setGuardian] = useState(false);
  const [ageBand, setAgeBand] = useState(false);
  const [dataMinimized, setDataMinimized] = useState(false);
  const [status, setStatus] = useState("");

  function saveFramework() {
    const result = validateParentConsent({ guardianConfirmed: guardian, ageBandConfirmed: ageBand, dataMinimized });
    setStatus(result.ok ? "Khung đồng ý hợp lệ; chế độ Nhí vẫn tắt." : "Cần đủ ba xác nhận.");
  }

  return (
    <section className="card">
      <p className="status-chip">{copy.kids.status}</p>
      <h1>{copy.kids.title}</h1>
      <p>{copy.kids.notCollecting}</p>
      <ul><li>{copy.kids.noFreeAI}</li><li>{copy.kids.noAds}</li></ul>
      {!enabled && <p role="status">Cờ production kids_mode = off. Không bật cho tới khi R-04 được xét và chủ dự án phê duyệt.</p>}
      <fieldset disabled={!enabled}>
        <legend>{copy.kids.submit}</legend>
        <label><input type="checkbox" checked={guardian} onChange={(event) => setGuardian(event.currentTarget.checked)} />{copy.kids.guardian}</label>
        <label><input type="checkbox" checked={ageBand} onChange={(event) => setAgeBand(event.currentTarget.checked)} />{copy.kids.ageBand}</label>
        <label><input type="checkbox" checked={dataMinimized} onChange={(event) => setDataMinimized(event.currentTarget.checked)} />{copy.kids.minimumData}</label>
        <button type="button" className="primary" onClick={saveFramework}>{copy.kids.submit}</button>
      </fieldset>
      {status && <p role="status">{status}</p>}
    </section>
  );
}
