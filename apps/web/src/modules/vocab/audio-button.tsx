"use client";

import { useEffect, useRef, useState } from "react";
import t from "./vocab.vi.json";

type AudioAsset = { status: "missing" } | { status: "available"; file: string };
type Status = "idle" | "playing" | "error" | "no-voice";

function chineseVoice(): SpeechSynthesisVoice | undefined {
  return window.speechSynthesis.getVoices().find((voice) => /^zh/i.test(voice.lang));
}

/**
 * Nút nghe. Thứ tự: tệp âm thanh có sẵn → giọng thiết bị (có nhãn rõ, không gọi là giọng người) → "Chưa có âm thanh".
 * Không tự phát khi vào trang; chỉ phát khi người học bấm.
 */
export function AudioButton({ audio, text, compact = false }: { audio: AudioAsset | undefined; text: string; compact?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [canSpeak, setCanSpeak] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    queueMicrotask(() => setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window));
    return () => { player.current?.pause(); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); };
  }, []);

  const hasFile = audio?.status === "available";
  if (!hasFile && !canSpeak) return <span className="audio-missing">{t.audio.missing}</span>;

  function play(rate: number) {
    setStatus("playing");
    if (audio?.status === "available") {
      const element = new Audio("/audio/vocab/" + audio.file);
      element.playbackRate = rate;
      player.current = element;
      element.onended = () => setStatus("idle");
      element.onerror = () => setStatus("error");
      void element.play().catch(() => setStatus("error"));
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const voice = chineseVoice();
    if (!voice && synth.getVoices().length > 0) { setStatus("no-voice"); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    utterance.rate = rate;
    if (voice) utterance.voice = voice;
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("error");
    synth.speak(utterance);
  }

  return <span className="audio-buttons" data-compact={compact || undefined}>
    <button type="button" className="audio-btn" data-variant="secondary" onClick={() => play(1)}
      aria-label={t.audio.aria.replace("{text}", text)}>▶ {t.audio.play}</button>
    {!compact && <button type="button" className="audio-btn" data-variant="secondary" onClick={() => play(0.75)}
      aria-label={t.audio.ariaSlow.replace("{text}", text)}>🐢 {t.audio.slow}</button>}
    {!hasFile && !compact && <small className="audio-note">{t.audio.device}</small>}
    <span role="status" className="audio-status">
      {status === "playing" ? t.audio.playing : status === "no-voice" ? t.audio.noVoice : status === "error" ? t.audio.error : ""}
    </span>
  </span>;
}
