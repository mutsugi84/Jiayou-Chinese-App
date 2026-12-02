"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatTurn } from "@jiayou/speaking-gym/conversation";
import copy from "@/i18n/vi.json";

const text = copy.aiRoom;

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition) as SpeechRecognitionCtor | null;
}

export function AiRoomPage() {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [fallback, setFallback] = useState(false);
  const [hasMic, setHasMic] = useState(false);
  const [hasStt, setHasStt] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setHasMic(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
      setHasStt(!!getRecognition());
    });
    return () => recognitionRef.current?.stop();
  }, []);

  function speak(item: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(item);
    u.lang = "zh-CN";
    const v = window.speechSynthesis.getVoices().find((x) => /^zh/i.test(x.lang));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  }

  function startRecording() {
    const Ctor = getRecognition();
    if (!Ctor) { setStatus(text.noSpeech); return; }
    if (!hasMic) { setStatus(text.noMic); return; }
    const rec = new Ctor();
    rec.lang = "zh-CN";
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) setInput((current) => (current ? `${current} ${transcript}` : transcript));
    };
    rec.onerror = () => setStatus(text.noSpeech);
    rec.onend = () => setRecording(false);
    recognitionRef.current = rec;
    try {
      rec.start();
      setRecording(true);
      setStatus("");
    } catch { setStatus(text.noSpeech); }
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setRecording(false);
  }

  async function send() {
    const trimmed = input.trim();
    if (!trimmed) return;
    const nextTurns = [...turns, { role: "user" as const, text: trimmed }];
    setTurns(nextTurns);
    setInput("");
    setStatus(text.thinking);
    setFallback(false);
    try {
      const response = await fetch("/api/ai/speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turns: nextTurns, level: "HSK1" }),
      });
      const data = await response.json();
      if (data.ok) {
        setTurns((current) => [...current, { role: "ai", text: data.text }]);
        setRemaining(data.remainingMinutes ?? null);
        setStatus("");
        speak(data.text);
      } else {
        setStatus(data.error ?? "Lỗi AI.");
        if (data.fallback === "branch") setFallback(true);
      }
    } catch {
      setStatus("Mất mạng. Thử lại.");
      setFallback(true);
    }
  }

  return <section className="card">
    <h1>{text.title}</h1>
    <p><span className="status-chip">{text.experimental}</span> · {text.intro}</p>
    <p><small>{text.aiLabel}</small></p>

    {remaining !== null && (
      <p role="status">{text.budget}: <strong>{remaining.toFixed(1)}</strong> {text.budgetUnit}</p>
    )}

    <div className="button-row">
      {!recording ? (
        <button type="button" className="primary" onClick={startRecording} disabled={!hasStt}>{text.record}</button>
      ) : (
        <button type="button" className="primary" onClick={stopRecording}>{text.stop}</button>
      )}
    </div>
    {!hasStt && <p role="status">{text.noSpeech}</p>}
    {!hasMic && <p role="status">{text.noMic}</p>}

    <label>
      {text.send}
      <input value={input} onChange={(e) => setInput(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
    </label>
    <button type="button" className="primary" onClick={send}>{text.send}</button>

    {status && <p role="status">{status}</p>}

    {fallback && (
      <p role="status">{text.fallback} <a href="/kich-ban">→ Kịch bản nhánh</a></p>
    )}

    <ol>
      {turns.map((turn, index) => (
        <li key={index} lang={turn.role === "ai" ? "zh-Hans" : undefined}>
          <strong>{turn.role === "user" ? "Bạn" : "AI"}:</strong> {turn.text}
        </li>
      ))}
    </ol>
    <p><small>{text.source}</small></p>
  </section>;
}