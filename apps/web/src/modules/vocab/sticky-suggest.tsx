"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadIndex } from "./senses-api";
import { dismissSticky, readSticky, stickyChanged, type StickyEntry } from "./sticky";
import type { IndexEntry } from "./types";
import { useVocab } from "./use-vocab";
import t from "./vocab.vi.json";

/** Gợi ý nhẹ: "Thêm N chỗ vướng vào thẻ ôn?". Người học chọn từng từ; không tự thêm. */
export function StickySuggest() {
  const { state, act, actMany } = useVocab();
  const [entries, setEntries] = useState<StickyEntry[]>([]);
  const [index, setIndex] = useState<Map<string, IndexEntry>>(new Map());
  const saved = useMemo(() => new Set(state ? Object.keys(state.progress.saved) : []), [state]);

  useEffect(() => {
    let active = true;
    void loadIndex().then((items) => { if (active) setIndex(new Map(items.map((item) => [item.senseId, item]))); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const refresh = () => setEntries(readSticky(saved).filter((entry) => index.size === 0 || index.has(entry.senseId)).slice(0, 5));
    queueMicrotask(refresh);
    window.addEventListener(stickyChanged, refresh);
    return () => window.removeEventListener(stickyChanged, refresh);
  }, [saved, index]);

  if (!state || entries.length === 0) return null;
  return <section className="sticky-suggest" aria-labelledby="sticky-title">
    <h2 id="sticky-title">{t.sticky.title}</h2>
    <p className="muted">{t.sticky.hint}</p>
    <ul>{entries.map((entry) => {
      const item = index.get(entry.senseId);
      return <li key={entry.senseId}>
        <Link prefetch={false} href={"/tu/" + entry.senseId} lang="zh-Hans" className="sticky-word">{item?.headword ?? entry.senseId}</Link>
        <span className="muted">{item ? item.pinyin + " · " + item.meaning : ""} · {t.sticky.source[entry.source]}</span>
        <span className="sticky-actions">
          <button type="button" data-variant="secondary" onClick={() => void act({ kind: "save", senseId: entry.senseId })}>{t.sticky.add}</button>
          <button type="button" data-variant="quiet" onClick={() => dismissSticky(entry.senseId)}>{t.sticky.dismiss}</button>
        </span>
      </li>;
    })}</ul>
    {entries.length > 1 && <button type="button" data-variant="primary"
      onClick={() => void actMany(entries.map((entry) => ({ kind: "save" as const, senseId: entry.senseId })))}>
      {t.sticky.addAll.replace("{n}", String(entries.length))}
    </button>}
  </section>;
}
