"use client";

import { Button, Card, Chip } from "@jiayou/ui/experience";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import vi from "@/i18n/vi.json";
import { searchVocab, setVocab, getSense, type Sense } from "./catalog.client";
import type { LexemeSense } from "@jiayou/content-schema/phase2-content";

type AudioStatus = LexemeSense["audio"]["normal"];
type Collocation = LexemeSense["collocations"][number];
type Chunk = LexemeSense["chunks"][number];
type Example = LexemeSense["examples"][number];
type RelatedWord = NonNullable<LexemeSense["relatedWords"]>[number];

const labels = vi.vocab;

export function WordCard({ senseId, allSenses }: { senseId: string; allSenses: Sense[] }) {
  const initialSense = getSense(senseId) ?? null;
  const [sense, setSense] = useState<Sense | null>(initialSense);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showVietnamese, setShowVietnamese] = useState(true);
  const [activeExample, setActiveExample] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    setVocab(allSenses);
  }, [allSenses]);

  function checkIfSaved(senseId: string): boolean {
    if (typeof window === "undefined") return false;
    try {
      const saved = localStorage.getItem("jiayou_saved_words");
      return saved ? JSON.parse(saved).includes(senseId) : false;
    } catch { return false; }
  }

  useEffect(() => {
    const s = getSense(senseId) ?? null;
    queueMicrotask(() => { setSense(s); if (s) setIsSaved(checkIfSaved(senseId)); });
  }, [senseId]);

  function toggleSave() {
    if (!sense) return;
    try {
      const saved = localStorage.getItem("jiayou_saved_words");
      const arr = saved ? JSON.parse(saved) : [];
      const idx = arr.indexOf(senseId);
      if (idx >= 0) {
        arr.splice(idx, 1);
        setIsSaved(false);
        setToast(labels.removedFromDeck);
      } else {
        arr.push(senseId);
        setIsSaved(true);
        setToast(labels.addedToDeck);
      }
      localStorage.setItem("jiayou_saved_words", JSON.stringify(arr));
      setTimeout(() => setToast(null), 2000);
    } catch { setToast(labels.saveError); }
  }

  function reportError() {
    setToast(labels.reportSent);
    setTimeout(() => setToast(null), 2000);
  }

  function getYouGlishUrl(word: string) {
    return `https://youglish.com/pronounce/${encodeURIComponent(word)}/chinese`;
  }

  function searchAndNavigate(word: string) {
    const results = searchVocab(word);
    if (results.length > 0) {
      router.push(`/tu/${results[0].senseId}`);
    }
  }

  function getForvoUrl(word: string) {
    return `https://forvo.com/search/${encodeURIComponent(word)}/zh/`;
  }

  if (!sense) {
    return (
      <Card>
        <p role="status">{labels.notFound}</p>
        <Link href="/lookup" className="home-action">{vi.lookup.close}</Link>
      </Card>
    );
  }

  return (
    <Card>
      <p className="eyebrow">{labels.experimental}</p>
      <h1 lang="zh-Hans" className="hanzi-large">{sense.headword}</h1>
      {sense.headwordTrad && sense.headwordTrad !== sense.headword && (
        <p className="hanzi-trad" lang="zh-Hant">{sense.headwordTrad}</p>
      )}

      <div className="word-header">
        <div className="pinyin-row">
          {showPinyin && <span className="pinyin">{sense.pinyin}</span>}
          <label className="toggle">
            <input type="checkbox" checked={showPinyin} onChange={e => setShowPinyin(e.target.checked)} />
            <span>{labels.showPinyin}</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={showVietnamese} onChange={e => setShowVietnamese(e.target.checked)} />
            <span>{labels.showVietnamese}</span>
          </label>
        </div>
        <div className="audio-row">
          <AudioButtons audio={sense.audio.normal} slowAudio={sense.audio.slow} />
        </div>
      </div>

      {sense.images && sense.images.length > 0 && (
        <div className="word-image">
          <img 
            src={sense.images[0].source} 
            alt={sense.images[0].alt} 
            width={sense.images[0].width}
            height={sense.images[0].height}
            loading="lazy"
          />
          <p className="image-credit">{labels.imageCredit}: {sense.images[0].source} ({sense.images[0].license})</p>
        </div>
      )}

      <div className="meaning-section">
        <h2>{labels.meaning}</h2>
        {showVietnamese && <p className="meaning-vi">{sense.meaningVi}</p>}
        {sense.meaningViShort && <p className="meaning-short">{sense.meaningViShort}</p>}
      </div>

      {sense.hanViet && (
        <div className="hanviet-section">
          <h2>{labels.hanViet}</h2>
          <p lang="zh-Hans">{sense.headword} = {sense.hanViet}</p>
          {sense.hanVietNote && <p className="note">{sense.hanVietNote}</p>}
        </div>
      )}

      <div className="meta-section">
        <div className="meta-grid">
          {sense.posTag && <Chip>{labels.posTag}: {sense.posTag}</Chip>}
          {sense.measureWord && <Chip>{labels.measureWord}: {sense.measureWord}</Chip>}
          {sense.register && <Chip>{labels.register}: {sense.register}</Chip>}
          <Chip>{labels.level}: {sense.level}</Chip>
          {sense.topics.map((t: string) => <Chip key={t}>{t}</Chip>)}
        </div>
      </div>

      {sense.falseFriendWarning && (
        <div className="warning-section" role="alert">
          <h2>{labels.falseFriend}</h2>
          <p>{sense.falseFriendWarning}</p>
        </div>
      )}

      <div className="collocations-section">
        <h2>{labels.collocations}</h2>
        <ul>
          {sense.collocations.map((col: Collocation, i: number) => (
            <li key={i}>
              <span lang="zh-Hans">{col.hanzi}</span> · {col.pinyin} · {col.vietnamese}
              <AudioButtons audio={col.audio} key={`col-${i}`} />
            </li>
          ))}
        </ul>
      </div>

      <div className="chunks-section">
        <h2>{labels.chunks}</h2>
        <ul>
          {sense.chunks.map((chunk: Chunk, i: number) => (
            <li key={i}>
              <span lang="zh-Hans">{chunk.hanzi}</span> · {chunk.pinyin} · {chunk.vietnamese}
              <AudioButtons audio={chunk.audio} key={`chunk-${i}`} />
            </li>
          ))}
        </ul>
      </div>

      <div className="examples-section">
        <h2>{labels.examples}</h2>
        <div className="example-nav">
          {sense.examples.map((_: Example, i: number) => (
            <button 
              key={i} 
              className={i === activeExample ? "active" : ""}
              onClick={() => setActiveExample(i)}
              aria-label={`${labels.example} ${i + 1}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {sense.examples.map((ex: Example, i: number) => (
          <div key={i} className={`example ${i === activeExample ? "active" : ""}`}>
            <p lang="zh-Hans">
              {ex.hanzi.split(" ").map((word: string, wi: number) => (
                <span key={wi} className="word-in-example" onClick={() => searchAndNavigate(word)}>
                  {word}
                </span>
              )).join(" ")}
            </p>
            {showPinyin && <p className="example-pinyin">{ex.pinyin}</p>}
            {showVietnamese && <p className="example-vietnamese">{ex.vietnamese}</p>}
            <AudioButtons audio={ex.audio} key={`ex-${i}`} />
            <p className="example-difficulty">{labels.difficulty}: {ex.difficulty}/3</p>
          </div>
        ))}
      </div>

      {sense.mnemonicVi && (
        <div className="mnemonic-section">
          <h2>{labels.mnemonic}</h2>
          <p>{sense.mnemonicVi}</p>
        </div>
      )}

      {sense.components && sense.components.length > 0 && (
        <div className="components-section">
          <h2>{labels.components}</h2>
          <p>{sense.components.join(" + ")}</p>
        </div>
      )}

      {sense.radicals && sense.radicals.length > 0 && (
        <div className="radicals-section">
          <h2>{labels.radicals}</h2>
          <p>{sense.radicals.join(", ")}</p>
        </div>
      )}

      {sense.relatedWords && sense.relatedWords.length > 0 && (
        <div className="related-section">
          <h2>{labels.relatedWords}</h2>
          <ul>
            {sense.relatedWords.map((rel: RelatedWord, i: number) => (
              <li key={i}>
                <Link href={`/tu/${rel.senseId}`}>{rel.senseId}</Link> ({rel.relation})
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="actions-section">
        <Button onClick={toggleSave} variant={isSaved ? "secondary" : "primary"} className="save-btn">
          {isSaved ? labels.saved : labels.saveToDeck}
        </Button>
        <Button variant="quiet" onClick={reportError}>{labels.report}</Button>
        <a href={getYouGlishUrl(sense.headword)} target="_blank" rel="noopener noreferrer" className="external-link">
          {labels.youglish}
        </a>
        <a href={getForvoUrl(sense.headword)} target="_blank" rel="noopener noreferrer" className="external-link">
          {labels.forvo}
        </a>
      </div>

      {toast && <div className="ui-toast" role="status">{toast}</div>}

      <Link href="/lookup" className="home-action">{vi.lookup.close}</Link>
    </Card>
  );
}

function AudioButtons({ audio, slowAudio }: { audio: AudioStatus; slowAudio?: AudioStatus }) {
  if (audio.status === "missing") {
    return <span className="audio-missing">{labels.audioMissing}</span>;
  }
  return (
    <div className="audio-buttons">
      <button type="button" className="audio-btn" aria-label={labels.playNormal}>
        🔊 {labels.normal}
      </button>
      {slowAudio && slowAudio.status === "available" && (
        <button type="button" className="audio-btn" aria-label={labels.playSlow}>
          🔊 {labels.slow}
        </button>
      )}
    </div>
  );
}