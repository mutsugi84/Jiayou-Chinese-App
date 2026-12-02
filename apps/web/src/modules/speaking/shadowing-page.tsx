"use client";

import { useEffect, useRef, useState } from "react";
import type { SpeakingPack } from "@jiayou/content-schema/speaking";
import { comparePitch } from "@jiayou/speaking-gym/pitch";
import copy from "@/i18n/vi.json";

const text = copy.speaking;

type Props = { pack: SpeakingPack };

export function ShadowingPage({ pack }: Props) {
  const [cueIndex, setCueIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("");
  const [hasMic, setHasMic] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [result, setResult] = useState<{ label: string; distance: number } | null>(null);
  const [clips, setClips] = useState<Array<{ id: number; url: string }>>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const clipIdRef = useRef(0);
  const cue = pack.shadowing[cueIndex];

  useEffect(() => {
    queueMicrotask(() => {
      setHasMic(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
    });
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function speak(item: { hanzi: string }) {
    if (!("speechSynthesis" in window)) {
      setStatus(text.noSpeech);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.hanzi);
    utterance.lang = "zh-CN";
    const voice = window.speechSynthesis.getVoices().find((v) => /^zh/i.test(v.lang));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  async function startRecording() {
    if (!hasMic) {
      setStatus(text.noMic);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type || "audio/webm" });
        const url = URL.createObjectURL(blob);
        clipIdRef.current += 1;
        const id = clipIdRef.current;
        setClips((current) => [{ id, url }, ...current]);
        setAudioUrl(url);
        setRecording(false);
        await analyze(blob);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setStatus("");
      setResult(null);
    } catch {
      setStatus(text.noMic);
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }

  async function analyze(blob: Blob) {
    if (!cue.referenceAudioUrl) {
      setResult({ label: text.refFar, distance: -1 });
      return;
    }
    try {
      const ctx = new AudioContext();
      const [refBuf, userBuf] = await Promise.all([
        fetch(cue.referenceAudioUrl).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)),
        blob.arrayBuffer().then((b) => ctx.decodeAudioData(b)),
      ]);
      const ref = refBuf.getChannelData(0);
      const user = userBuf.getChannelData(0);
      const comparison = comparePitch(ref, user);
      setResult({ label: comparison.label, distance: comparison.distance });
      await ctx.close();
    } catch {
      setResult({ label: text.refFar, distance: -1 });
    }
  }

  function removeClip(id: number) {
    setClips((current) => {
      const target = current.find((clip) => clip.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((clip) => clip.id !== id);
    });
    if (audioUrl && clips.find((clip) => clip.id === id)?.url === audioUrl) {
      setAudioUrl(null);
      setResult(null);
    }
  }

  return <section className="card">
    <h1>{text.shadowing}</h1>
    <p><span className="status-chip">{text.experimental}</span> · {text.deviceVoice}</p>
    <p>{text.shadowingIntro}</p>

    <nav aria-label={text.shadowing}>
      {pack.shadowing.map((item, index) => (
        <button type="button" className={index === cueIndex ? "primary" : "secondary"} key={item.id} onClick={() => { setCueIndex(index); setResult(null); setStatus(""); }}>
          {item.hanzi}
        </button>
      ))}
    </nav>

    <h2 lang="zh-Hans">{cue.hanzi}</h2>
    <p>{cue.pinyin} · {cue.vietnamese}</p>

    <div className="button-row">
      <button type="button" className="secondary" onClick={() => speak(cue)}>{text.playRef}</button>
      {!recording ? (
        <button type="button" className="primary" onClick={startRecording}>{text.record}</button>
      ) : (
        <button type="button" className="primary" onClick={stopRecording}>{text.stop}</button>
      )}
    </div>

    {status && <p role="status">{status}</p>}
    {recording && <p role="status">{text.record}…</p>}

    {result && (
      <p role="status">
        <strong>{result.label}</strong>
        {result.distance >= 0 && ` · ${result.distance.toFixed(1)}`}
      </p>
    )}

    {audioUrl && <audio controls src={audioUrl} />}

    <h3>{text.recordings}</h3>
    {clips.length === 0 ? <p>{text.empty}</p> : (
      <ul>
        {clips.map((clip) => (
          <li key={clip.id}>
            <audio controls src={clip.url} />
            <button type="button" className="secondary" onClick={() => removeClip(clip.id)}>{text.delete}</button>
          </li>
        ))}
      </ul>
    )}
    <p><small>{text.source}</small></p>
  </section>;
}