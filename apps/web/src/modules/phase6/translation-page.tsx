"use client";

import { useState } from "react";
import { translationRubric, scoreTranslation } from "@jiayou/core/writing";

export function TranslationPage() {
  const [check, setCheck] = useState({ meaning: false, tone: false, terminology: false, omission: false });
  const result = scoreTranslation(check);
  const labels: Record<keyof typeof check, string> = { meaning: "Giữ nghĩa", tone: "Giữ giọng", terminology: "Thuật ngữ đúng", omission: "Không bỏ sót" };
  return <section className="card">
    <p className="status-chip">Bản xem trước</p>
    <h1>Dịch có bối cảnh</h1>
    <p lang="zh-Hans">会议结束后，请把三份报告发给客户。</p>
    <label>Bản dịch của bạn
      <textarea rows={5} defaultValue="Sau cuộc họp, hãy gửi ba báo cáo cho khách hàng." />
    </label>
    <h2>Rubric tự chấm</h2>
    {translationRubric().map((key) => <label key={key}><input type="checkbox" checked={check[key]} onChange={(event) => setCheck((current) => ({ ...current, [key]: event.currentTarget.checked }))} />{labels[key]}</label>)}
    <p role="status">{result.complete ? "Bản dịch đáp ứng đủ 4 tiêu chí tự chấm." : "Hoàn thành từng tiêu chí trước khi lưu."}</p>
  </section>;
}
