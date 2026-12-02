"use client";
import { useState } from "react";

export function Worksheet({ initial }: { initial: string }) {
  const [input, setInput] = useState(initial);
  const [status, setStatus] = useState("");
  const chars = [...input].filter((char) => /\p{Script=Han}/u.test(char)).slice(0, 12);
  async function download() {
    try {
      const { worksheetPdf } = await import("./worksheet-pdf");
      const blob = await worksheetPdf(chars);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "jiayou-phieu-luyen-viet.pdf";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Đã tạo phiếu PDF.");
    } catch { setStatus("Chưa tạo được PDF. Cậu có thể dùng nút In."); }
  }
  return <section className="card worksheet"><h1>Thư viện phiếu luyện viết</h1>
    <div className="print-controls"><label>Chữ Hán <input maxLength={24} value={input} onChange={(event) => setInput(event.target.value)}/></label>
    <button type="button" disabled={!chars.length} onClick={() => window.print()}>In hoặc lưu PDF</button>
    <button type="button" disabled={!chars.length} onClick={() => void download()}>Tải PDF</button>
    <p role="status">{status}</p></div>
    <div className="worksheet-paper">{chars.map((char, row) => <div className="worksheet-row" key={row}>
      {Array.from({length: 10}, (_, column) => <span className="worksheet-cell" lang="zh-Hans" key={column}>{column === 0 ? char : ""}</span>)}
    </div>)}</div>
  </section>;
}
