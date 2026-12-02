"use client";

import { useEffect, useRef, useState } from "react";
import { initRetell, recordSpoken, toggleRubric, rubricProgress, DEFAULT_RETELL_RUBRIC } from "@jiayou/speaking-gym/retell";
import copy from "@/i18n/vi.json";

const text = copy.retell;

export function RetellPage() {
  const [state, setState] = useState(() => initRetell(3));
  const [recording, setRecording] = useState(false);
  const [hasMic, setHasMic] = useState(false);
  const [status, setStatus] = useState("");
  const [clips, setClips] = useState<Array<{ id: number; url: string }>>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const clipIdRef = useRef(0);

  useEffect(() => {
    queueMicrotask(() => setHasMic(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia));
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  async function start() {
    if (!hasMic) { setStatus(text.noMic); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type || "audio/webm" });
        clipIdRef.current += 1;
        setClips((c) => [{ id: clipIdRef.current, url: URL.createObjectURL(blob) }, ...c]);
        setRecording(false);
        setState((s) => recordSpoken(s, 3));
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setStatus("");
    } catch { setStatus(text.noMic); }
  }

  function stop() {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }

  function remove(id: number) {
    setClips((c) => {
      const t = c.find((x) => x.id === id);
      if (t) URL.revokeObjectURL(t.url);
      return c.filter((x) => x.id !== id);
    });
  }

  const progress = rubricProgress(state, DEFAULT_RETELL_RUBRIC);

  return <section className="card">
    <h1>{text.title}</h1>
    <p><span className="status-chip">{text.experimental}</span></p>
    <p>{text.intro}</p>

    <p>{text.spoken}: {state.spokenCount}/3 {state.completed && `· ${text.done}`}</p>
    <div className="button-row">
      {!recording ? <button type="button" className="primary" onClick={start}>{text.record}</button>
        : <button type="button" className="primary" onClick={stop}>{text.stop}</button>}
    </div>
    {status && <p role="status">{status}</p>}

    <h2>{text.rubric}</h2>
    <ul>
      {DEFAULT_RETELL_RUBRIC.map((item) => (
        <li key={item.id}>
          <label>
            <input type="checkbox" checked={!!state.checked[item.id]} onChange={() => setState((s) => toggleRubric(s, item.id))} />
            {item.label}
          </label>
        </li>
      ))}
    </ul>
    <p role="status">{Math.round(progress * 100)}%</p>

    <h3>{text.play}</h3>
    {clips.length === 0 ? <p>{copy.journal.empty}</p> : (
      <ul>{clips.map((clip) => (
        <li key={clip.id}>
          <audio controls src={clip.url} />
          <button type="button" className="secondary" onClick={() => remove(clip.id)}>{copy.journal.delete}</button>
        </li>
      ))}</ul>
    )}
    <p><small>{text.source}</small></p>
  </section>;
}