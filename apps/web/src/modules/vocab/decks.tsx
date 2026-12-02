"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { parseImport, toCsv, csvLimits, type ExportRow, type ImportResult } from "./csv";
import { StickySuggest } from "./sticky-suggest";
import { loadIndex, loadSenses } from "./senses-api";
import { addCustomSenses, removeCustomSense } from "./store";
import { useVocab } from "./use-vocab";
import type { IndexEntry } from "./types";

export function Decks() {
  const { state, error, act, reload } = useVocab();
  const [index, setIndex] = useState<IndexEntry[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("saved");
  const [preview, setPreview] = useState<ImportResult>();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => { void loadIndex().then(setIndex); }, []);
  const saved = state?.progress.saved ?? {};
  const words = [...index, ...(state?.custom ?? []).map((card) => ({
    senseId: card.id, headword: card.hanzi, pinyin: card.pinyin, meaning: card.meaning, level: "Cá nhân",
  }))].filter((card) => (filter === "all" || (saved[card.senseId] && (filter !== "held" || saved[card.senseId].suspended))) &&
    [card.headword, card.pinyin, card.meaning].some((value) => value.toLowerCase().includes(query.trim().toLowerCase())));
  async function exportDeck() {
    if (!state) return;
    const official = await loadSenses(Object.keys(saved));
    if (Object.keys(saved).some((id) => !id.startsWith("custom-") && !official.has(id))) {
      setMessage("Chưa tải đủ dữ liệu để xuất. Cậu thử lại khi có mạng.");
      return;
    }
    const rows: ExportRow[] = [...official.values()].map((word) => ({
      hanzi: word.headword, pinyin: word.pinyin, meaning: word.meaningVi, hanViet: word.hanViet,
      example: word.examples[0]?.hanzi, tags: word.topics,
    }));
    rows.push(...state.custom.map((card) => ({ ...card, hanViet: undefined, example: card.example, tags: ["custom"] })));
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "jiayou-bo-the.csv"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function add(cards: NonNullable<ImportResult["cards"]>) {
    if (!state || pending || !cards.length) return;
    setPending(true);
    setMessage("Đang lưu thẻ…");
    try { await addCustomSenses(state.scope, cards); await reload(state.scope); setPreview(undefined); setMessage("Đã lưu thẻ."); }
    catch { setMessage("Chưa lưu được thẻ. Cậu thử lại nhé."); }
    finally { setPending(false); }
  }
  return <section className="card">
    <h1>Bộ thẻ</h1><p><Link prefetch={false} href="/on-tap?quick=1">Ôn nhanh 5 thẻ</Link></p>
    <StickySuggest/>
    <label>Tìm trong bộ thẻ <input value={query} onChange={(e) => setQuery(e.target.value)}/></label>
    <label>Hiển thị <select value={filter} onChange={(e) => setFilter(e.target.value)}>
      <option value="saved">Đã lưu</option><option value="all">Tất cả thẻ HSK 1 và cá nhân</option><option value="held">Tạm ngưng</option>
    </select></label>
    {error ? <div><p role="alert">Chưa đọc được bộ thẻ.</p><button type="button" onClick={() => void reload()}>Thử lại</button></div> : !state ? <p role="status">Đang tải bộ thẻ…</p> : !words.length && <p>Chưa có thẻ phù hợp. Chọn «Tất cả» để tìm và lưu từ.</p>}
    <ul>{words.map((word) => {
      const item = saved[word.senseId];
      const custom = word.senseId.startsWith("custom-");
      return <li key={word.senseId}>
        {custom ? <span lang="zh-Hans">{word.headword}</span> : <Link lang="zh-Hans" prefetch={false} href={"/tu/" + word.senseId}>{word.headword}</Link>}
        {" · " + word.pinyin + " · " + word.meaning + " · " + word.level}
        <button type="button" className="secondary" disabled={!state} onClick={() => void act({ kind: item ? item.suspended ? "resume" : "hold" : "save", senseId: word.senseId })}>{item ? item.suspended ? "Ôn lại" : "Tạm ngưng" : "Lưu"}</button>
        {item && <button type="button" className="secondary" onClick={() => {
          if (!state) return;
          if (custom) void removeCustomSense(state.scope, word.senseId).then(() => reload(state.scope)).catch(() => setMessage("Chưa bỏ được thẻ."));
          else void act({ kind: "drop", senseId: word.senseId });
        }}>Bỏ khỏi bộ</button>}
      </li>;
    })}</ul>
    <details><summary>Thêm thẻ cá nhân</summary><form action={async (form) => {
      const [hanzi, pinyin, meaning, example] = ["hanzi","pinyin","meaning","example"].map((key) => String(form.get(key) ?? "").trim());
      if (/\p{Script=Han}/u.test(hanzi) && pinyin && meaning) await add([{ hanzi, pinyin, meaning, example }]);
      else setMessage("Nhập chữ Hán, pinyin và nghĩa.");
    }}>
      <label>Chữ Hán <input name="hanzi" required maxLength={40}/></label>
      <label>Pinyin <input name="pinyin" required maxLength={100}/></label>
      <label>Nghĩa <input name="meaning" required maxLength={200}/></label>
      <label>Ví dụ <input name="example" maxLength={200}/></label>
      <button disabled={!state || pending}>Thêm thẻ</button>
    </form></details>
    <label>Nhập CSV hoặc TSV <input type="file" accept=".csv,.tsv,text/csv" disabled={!state} onChange={async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > csvLimits.bytes) { setPreview(undefined); setMessage("Tệp vượt giới hạn 256 KiB."); return; }
      try { setPreview(parseImport(await file.text(), new Set((state?.custom ?? []).map((c) => c.hanzi)))); }
      catch { setMessage("Chưa đọc được tệp."); }
    }}/></label>
    {preview && <div><p>{preview.cards.length} thẻ có thể nhập · {preview.issues.length} dòng cần sửa</p>
      <ul>{preview.cards.slice(0, 10).map((card, i) => <li key={i}>{card.hanzi} · {card.meaning}</li>)}</ul>
      <ul>{preview.issues.slice(0, 10).map((issue) => <li key={issue.row}>Dòng {issue.row}: {issue.reason}</li>)}</ul>
      <button type="button" disabled={!state || !preview.cards.length || pending} onClick={() => void add(preview.cards)}>Xác nhận nhập</button>
    </div>}
    <button type="button" disabled={!state} onClick={() => void exportDeck().catch(() => setMessage("Chưa xuất được bộ thẻ."))}>Xuất CSV</button>
    <p role="status">{message}</p>
  </section>;
}
