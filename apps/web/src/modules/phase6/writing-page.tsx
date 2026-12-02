"use client";

import { useState } from "react";
import { gradeWritingDraft } from "@jiayou/core/writing";

export function WritingPage() {
  const [draft, setDraft] = useState("");
  const [genre, setGenre] = useState<"message" | "email" | "essay">("email");
  const report = gradeWritingDraft(draft, genre);
  return <section className="card">
    <p className="status-chip">Bản xem trước</p>
    <h1>Viết trong tình huống</h1>
    <label>Thể loại
      <select value={genre} onChange={(event) => setGenre(event.currentTarget.value as "message" | "email" | "essay")}>
        <option value="message">Tin nhắn</option><option value="email">Email</option><option value="essay">Đoạn lập luận</option>
      </select>
    </label>
    <label>Mục tiêu và người nhận
      <input defaultValue="Xin phép đổi lịch họp với đồng nghiệp" />
    </label>
    <label>Bản nháp
      <textarea value={draft} onChange={(event) => setDraft(event.currentTarget.value)} rows={8} />
    </label>
    <p>{report.label} · {report.hanziCount} chữ Hán</p>
    <ul>{report.checklist.map((item) => <li key={item}><label><input type="checkbox" />{item}</label></li>)}</ul>
    <p role="status">{report.complete ? "Bản nháp đủ độ dài để tự rà." : "Thêm mục tiêu và vài câu cụ thể."}</p>
  </section>;
}
