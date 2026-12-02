"use client";

import { useState } from "react";
import { normalizeCommunityScope, validateCommunityAction } from "@jiayou/core/community";

export function CommunityPage() {
  const [scope, setScope] = useState<"private" | "preview">("private");
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  function submit() {
    const result = validateCommunityAction({ scope, adultsOnly: true, childInvolved: false });
    setMessage(result.ok ? "Bản nháp đã lưu trong khung riêng tư. Chưa mở cộng đồng công khai." : "Không thể chia sẻ: " + result.reason);
  }
  return <section className="card">
    <p className="status-chip">Cờ community = tắt</p>
    <h1>Cộng đồng có điều phối · khung</h1>
    <p>Nộp bản đầu, nhận 1–2 góp ý theo rubric, làm lại và xem trước/sau.</p>
    <label>Phạm vi
      <select value={scope} onChange={(event) => setScope(normalizeCommunityScope(event.currentTarget.value) as "private" | "preview")}>
        <option value="private">Riêng tư</option><option value="preview">Chỉ xem trước</option>
      </select>
    </label>
    <label>Bản đầu
      <textarea value={draft} onChange={(event) => setDraft(event.currentTarget.value)} rows={6} />
    </label>
    <button type="button" className="primary" onClick={submit}>Lưu khung</button>
    {message && <p role="status">{message}</p>}
  </section>;
}
