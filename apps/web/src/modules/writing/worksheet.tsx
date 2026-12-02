"use client";
import { useState } from "react";
import { loadIndex } from "../vocab/senses-api";
import type { WorksheetOptions, WorksheetRow } from "./worksheet-pdf";

export function Worksheet({ initial }: { initial: string }) {
  const [input, setInput] = useState(initial);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<WorksheetOptions["mode"]>("copy");
  const [grid, setGrid] = useState<WorksheetOptions["grid"]>("square");
  const [columns, setColumns] = useState(10);
  const [showHints, setShowHints] = useState(false);
  const chars = [...input].filter((char) => /\p{Script=Han}/u.test(char)).slice(0, 12);

  async function download() {
    if (busy) return;
    setBusy(true);
    setStatus("Đang tạo phiếu…");
    try {
      const { worksheetPdf } = await import("./worksheet-pdf");
      const index = (showHints || mode === "quiz") ? await loadIndex() : [];
      const rows: WorksheetRow[] = await Promise.all(chars.map(async (char) => {
        const word = index.find((entry) => entry.headword === char);
        const row: WorksheetRow = { char, clue: word && word.pinyin + " · " + word.meaning };
        if (mode === "strokes") {
          const response = await fetch("/api/strokes?char=" + encodeURIComponent(char), { signal: AbortSignal.timeout(8_000) });
          if (!response.ok) throw Error();
          const data = await response.json() as { medians?: WorksheetRow["medians"] };
          if (!data.medians?.length) throw Error();
          row.medians = data.medians;
        }
        return row;
      }));
      if (mode === "quiz" && rows.some(({ clue }) => !clue)) {
        setStatus("Phiếu tự kiểm cần pinyin và nghĩa. Hãy chọn chữ đơn có trong từ điển Jiayou.");
        return;
      }
      const blob = await worksheetPdf(rows, { mode, grid, columns, showHints });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "jiayou-phieu-luyen-viet.pdf";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Đã tạo phiếu PDF.");
    } catch { setStatus(mode === "strokes" ? "Chưa tải được thứ tự nét cho tất cả các chữ. Hãy kiểm tra mạng hoặc chọn chế độ chép." : "Chưa tạo được PDF. Cậu có thể dùng nút In."); }
    finally { setBusy(false); }
  }

  return <section className="card worksheet"><h1>Thư viện phiếu luyện viết</h1>
    <div className="print-controls">
      <label>Chữ Hán <input maxLength={24} value={input} onChange={(event) => setInput(event.target.value)}/></label>
      <label>Loại phiếu <select value={mode} onChange={(event) => {
        const value = event.target.value;
        if (value === "copy" || value === "strokes" || value === "quiz") setMode(value);
      }}>
        <option value="copy">Chép chữ</option><option value="strokes">Thứ tự nét</option><option value="quiz">Tự kiểm và đáp án riêng</option>
      </select></label>
      <label>Loại ô <select value={grid} onChange={(event) => setGrid(event.target.value === "rice" ? "rice" : "square")}>
        <option value="square">Ô chữ điền</option><option value="rice">Ô chữ mễ</option>
      </select></label>
      <label>Số ô mỗi dòng <select value={columns} onChange={(event) => setColumns(Number(event.target.value))}>
        <option value="10">10 ô · nhỏ</option><option value="8">8 ô · vừa</option><option value="6">6 ô · lớn</option>
      </select></label>
      <label className="inline-option"><input type="checkbox" checked={showHints || mode === "quiz"} disabled={mode === "quiz"} onChange={(event) => setShowHints(event.target.checked)}/>Pinyin và nghĩa</label>
      <button type="button" disabled={!chars.length || mode !== "copy" || showHints} onClick={() => window.print()}>In hoặc lưu PDF</button>
      <button type="button" disabled={!chars.length || busy} onClick={() => void download()}>Tải PDF</button>
      <p role="status">{status}</p>
    </div>
    <div className="worksheet-paper">{chars.map((char, row) => <div className="worksheet-row" style={{ gridTemplateColumns: "repeat(" + columns + ", minmax(0, 1fr))" }} key={row}>
      {Array.from({ length: columns }, (_, column) => <span className="worksheet-cell" lang="zh-Hans" key={column}>{column === 0 && mode !== "quiz" ? char : ""}</span>)}
    </div>)}</div>
  </section>;
}
