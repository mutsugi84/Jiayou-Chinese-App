"use client";

import { useEffect, useRef, useState } from "react";
import type { ListeningPack } from "@jiayou/content-schema/listening";
import { normalizeDictation, scoreDictation } from "@jiayou/core/listening";
import copy from "@/i18n/vi.json";

type Props = { pack: ListeningPack };

export function ListeningPage({ pack }: Props) {
  const [itemIndex, setItemIndex] = useState(0);
  const [cueIndex, setCueIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showPinyin, setShowPinyin] = useState(false);
  const [answer, setAnswer] = useState("");
  const [dictationResult, setDictationResult] = useState<"matched" | "missed" | "">("");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizStatus, setQuizStatus] = useState<Record<string, "correct" | "wrong">>({});
  const [hasVoice, setHasVoice] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const item = pack.items[itemIndex];

  useEffect(() => {
    queueMicrotask(() => {
      setHasVoice("speechSynthesis" in window);
    });
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function speakCue(index: number, repeat = false) {
    if (!("speechSynthesis" in window)) {
      setVoiceStatus(copy.listening.noVoice);
      setShowTranscript(true);
      return;
    }
    const cue = item.cues[index];
    if (!cue) return;
    window.speechSynthesis.cancel();
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((candidate) => /^zh/i.test(candidate.lang));
    if (voices.length > 0 && !voice) {
      setVoiceStatus(copy.listening.noVoice);
      setShowTranscript(true);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(cue.hanzi);
    utterance.lang = "zh-CN";
    utterance.rate = speed;
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      if (repeat && loop) speakCue(index, true);
      else setVoiceStatus("");
    };
    utterance.onerror = () => {
      setVoiceStatus(copy.listening.noVoice);
      setShowTranscript(true);
    };
    utteranceRef.current = utterance;
    setCueIndex(index);
    setVoiceStatus("");
    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    setLoop(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function selectItem(index: number) {
    stop();
    setItemIndex(index);
    setCueIndex(0);
    setAnswer("");
    setDictationResult("");
    setQuizAnswers({});
    setQuizStatus({});
  }

  function checkQuestion(questionId: string, answerId: string) {
    const question = item.questions.find((candidate) => candidate.id === questionId);
    if (!question) return;
    setQuizAnswers((current) => ({ ...current, [questionId]: answerId }));
    setQuizStatus((current) => ({
      ...current,
      [questionId]: answerId === question.answerId ? "correct" : "wrong",
    }));
  }

  const cue = item.cues[cueIndex];
  const alternatives = item.cues.map((candidate) => candidate.hanzi);

  return (
    <section className="card">
      <h1>{copy.listening.title}</h1>
      <p><span className="status-chip">{copy.listening.experimental}</span> · {copy.listening.deviceVoice}</p>
      <nav aria-label={copy.listening.title}>
        {pack.items.map((candidate, index) => (
          <button type="button" className={index === itemIndex ? "primary" : "secondary"} key={candidate.id} onClick={() => selectItem(index)}>
            {candidate.titleVi}
          </button>
        ))}
      </nav>

      <h2>{item.titleVi}</h2>
      <p>{item.transcriptLabel}</p>
      {!hasVoice && <p role="status">{copy.listening.noVoice}</p>}
      {voiceStatus && <p role="status">{voiceStatus}</p>}

      <fieldset>
        <legend>Tốc độ</legend>
        {[0.75, 1, 1.25].map((value) => (
          <label key={value}>
            <input type="radio" name="speed" checked={speed === value} onChange={() => setSpeed(value)} />
            {value}
          </label>
        ))}
      </fieldset>

      <div className="button-row">
        <button type="button" className="primary" onClick={() => speakCue(cueIndex)}>{copy.listening.playCue}</button>
        <button type="button" className="secondary" onClick={() => { setLoop(true); speakCue(cueIndex, true); }}>{copy.listening.loop}</button>
        <button type="button" className="secondary" onClick={stop}>{copy.listening.stop}</button>
      </div>

      {item.cues.map((candidate, index) => (
        <button type="button" className={index === cueIndex ? "primary" : "secondary"} key={candidate.id} onClick={() => speakCue(index)}>
          Câu {index + 1}
        </button>
      ))}

      {loop && <p role="status">{copy.listening.loop}</p>}
      {cue && <p><strong>Câu {cueIndex + 1}:</strong> {showPinyin ? `${cue.pinyin} · ${cue.vietnamese}` : copy.listening.dictation}</p>}

      <button type="button" className="secondary" onClick={() => setShowPinyin((value) => !value)}>
        {copy.listening.pinyin}
      </button>
      <button type="button" className="secondary" onClick={() => setShowTranscript((value) => !value)}>
        {showTranscript ? copy.listening.hideTranscript : copy.listening.transcript}
      </button>

      {showTranscript && (
        <ol>
          {item.cues.map((candidate) => (
            <li key={candidate.id} lang="zh-Hans">
              {candidate.hanzi}
              {showPinyin && <> · {candidate.pinyin} · {candidate.vietnamese}</>}
            </li>
          ))}
        </ol>
      )}

      <section aria-labelledby="dictation-heading">
        <h2 id="dictation-heading">{copy.listening.dictation}</h2>
        <label>
          {copy.listening.answerLabel}
          <input value={answer} onChange={(event) => setAnswer(event.currentTarget.value)} placeholder={copy.listening.dictationPlaceholder} />
        </label>
        <button type="button" className="primary" onClick={() => setDictationResult(scoreDictation(answer, alternatives))}>
          {copy.listening.check}
        </button>
        {dictationResult && <p role="status">{copy.listening[dictationResult]}</p>}
        {answer && normalizeDictation(answer) && <small>{normalizeDictation(answer)}</small>}
      </section>

      <section aria-labelledby="questions-heading">
        <h2 id="questions-heading">{copy.listening.questions}</h2>
        {item.questions.map((question) => (
          <fieldset key={question.id}>
            <legend>{question.prompt}</legend>
            {question.choices.map((choice) => (
              <button type="button"
                className={quizAnswers[question.id] === choice.id ? "primary" : "secondary"}
                key={choice.id}
                onClick={() => checkQuestion(question.id, choice.id)}>
                {choice.text}
              </button>
            ))}
            {quizStatus[question.id] && <p role="status">{copy.listening[quizStatus[question.id]]}</p>}
          </fieldset>
        ))}
      </section>
      <p><small>{copy.listening.source}</small></p>
    </section>
  );
}
