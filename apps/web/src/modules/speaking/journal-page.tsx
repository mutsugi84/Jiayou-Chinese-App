"use client";

import { useEffect, useRef, useState } from "react";
import { createEntry, addEntry, removeEntry, entriesThisWeek, formatDuration, JOURNAL_CRITERIA } from "@jiayou/speaking-gym/journal";
import copy from "@/i18n/vi.json";

const text = copy.journal;
const STORAGE_KEY = "jiayou-speaking-journal";

type StoredEntry = { id: string; createdAt: number; durationMs: number; criterion: string; note: string };

function loadEntries(): StoredEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function JournalPage() {
  const [entries, setEntries] = useState<StoredEntry[]>([]);
  const [recording, setRecording] = useState(false);
  const [hasMic, setHasMic] = useState(false);
  const [status, setStatus] = useState("");
  const [criterion, setCriterion] = useState<string>(JOURNAL_CRITERIA[0]);
  const [note, setNote] = useState("");
  const [duration, setDuration] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startRef = useRef(0);

  useEffect(() => {
    queueMicrotask(() => {
      setHasMic(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
      setEntries(loadEntries());
    });
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  function persist(next: StoredEntry[]) {
    setEntries(next);
    if (typeof window !== "undefined") {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    }
  }

  async function start() {
    if (!hasMic) { setStatus(text.noMic); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const ms = Date.now() - startRef.current;
        setDuration(ms);
        setRecording(false);
      };
      recorder.start();
      recorderRef.current = recorder;
      startRef.current = Date.now();
      setRecording(true);
      setStatus("");
    } catch { setStatus(text.noMic); }
  }

  function stop() {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }

  function save() {
    const id = `j-${Date.now()}`;
    const entry = createEntry(id, duration, criterion, note);
    persist(addEntry(entries, entry));
    setNote("");
    setDuration(0);
  }

  function remove(id: string) { persist(removeEntry(entries, id)); }

  const week = entriesThisWeek(entries);

  return <section className="card">
    <h1>{text.title}</h1>
    <p><span className="status-chip">{text.experimental}</span> · {text.intro}</p>

    <div className="button-row">
      {!recording ? <button type="button" className="primary" onClick={start}>{text.record}</button>
        : <button type="button" className="primary" onClick={stop}>{text.stop}</button>}
      <span>{formatDuration(duration)}</span>
    </div>
    {status && <p role="status">{status}</p>}

    <label>{text.criterion}
      <select value={criterion} onChange={(e) => setCriterion(e.currentTarget.value)}>
        {JOURNAL_CRITERIA.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
    <label>{text.note}
      <input value={note} onChange={(e) => setNote(e.currentTarget.value)} />
    </label>
    <button type="button" className="primary" onClick={save} disabled={duration === 0}>{text.save}</button>

    <p>{text.thisWeek}: {week.length}</p>
    {entries.length === 0 ? <p>{text.empty}</p> : (
      <ul>{entries.map((entry) => (
        <li key={entry.id}>
          {new Date(entry.createdAt).toLocaleString("vi-VN")} · {formatDuration(entry.durationMs)} · {entry.criterion} {entry.note && `· ${entry.note}`}
          <button type="button" className="secondary" onClick={() => remove(entry.id)}>{text.delete}</button>
        </li>
      ))}</ul>
    )}
    <p><small>{text.source}</small></p>
  </section>;
}