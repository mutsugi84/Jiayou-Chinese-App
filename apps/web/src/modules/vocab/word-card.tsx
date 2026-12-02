"use client";

import { Card, Chip } from "@jiayou/ui/experience";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { CatalogReport } from "../phase1/catalog-report";
import { AudioButton } from "./audio-button";
import { loadIndex } from "./senses-api";
import { tokenize } from "./tokenize";
import type { IndexEntry, Sense } from "./types";
import { useVocab } from "./use-vocab";
import t from "./vocab.vi.json";

const hideImagesKey = "jiayou-hide-images";

function readHideImages() {
  try { return localStorage.getItem(hideImagesKey) === "1"; } catch { return false; }
}

/** Câu tiếng Trung với từng từ có trong từ vựng bấm được để mở thẻ từ tương ứng. */
function TappableSentence({ text, entries, selfId }: { text: string; entries: IndexEntry[]; selfId: string }) {
  const tokens = useMemo(() => tokenize(text, entries), [text, entries]);
  return <span lang="zh-Hans">{tokens.map((token, index) => token.senseId && token.senseId !== selfId
    ? <Link key={index} prefetch={false} href={"/tu/" + token.senseId} className="word-in-example">{token.text}</Link>
    : <span key={index}>{token.text}</span>)}</span>;
}

export function WordCard({ sense }: { sense: Sense }) {
  const { state, act } = useVocab();
  const [entries, setEntries] = useState<IndexEntry[]>([]);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showVietnamese, setShowVietnamese] = useState(true);
  const [hideImages, setHideImages] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    void loadIndex().then((items) => { if (active) setEntries(items); });
    queueMicrotask(() => setHideImages(readHideImages()));
    return () => { active = false; };
  }, []);

  const saved = Boolean(state?.progress.saved[sense.senseId]);
  const names = useMemo(() => new Map(entries.map((entry) => [entry.senseId, entry])), [entries]);
  const strokeChars = [...sense.headword].filter((char) => /\p{Script=Han}/u.test(char));

  async function toggleSave() {
    await act({ kind: saved ? "drop" : "save", senseId: sense.senseId });
    setToast(saved ? t.card.removed : t.card.added);
    setTimeout(() => setToast(""), 2500);
  }

  function toggleImages(hidden: boolean) {
    setHideImages(hidden);
    try { localStorage.setItem(hideImagesKey, hidden ? "1" : "0"); } catch { /* không lưu được thì chỉ áp dụng cho trang này */ }
  }

  return <Card>
    <article className="word-card" aria-labelledby="word-title">
      <p className="eyebrow">{t.card.experimental}</p>
      <h1 id="word-title" lang="zh-Hans" className="hanzi-large">{sense.headword}</h1>
      {sense.headwordTrad && sense.headwordTrad !== sense.headword && <p lang="zh-Hant" className="hanzi-trad">{t.card.traditional}: {sense.headwordTrad}</p>}
      <div className="word-header">
        {showPinyin && <p className="pinyin" lang="zh-Latn-pinyin">{sense.pinyin}</p>}
        <AudioButton audio={sense.audio.normal} text={sense.headword} />
        <div className="word-toggles">
          <label className="toggle"><input type="checkbox" checked={showPinyin} onChange={(event) => setShowPinyin(event.target.checked)} /> {t.card.showPinyin}</label>
          <label className="toggle"><input type="checkbox" checked={showVietnamese} onChange={(event) => setShowVietnamese(event.target.checked)} /> {t.card.showVietnamese}</label>
        </div>
      </div>

      {sense.image && !hideImages && <figure className="word-image">
        <Image unoptimized src={"/img/vocab/" + sense.image.file} alt={sense.image.alt} width={sense.image.width} height={sense.image.height} loading="lazy" decoding="async" />
        <figcaption>{t.card.imageCredit}: {sense.image.source}</figcaption>
      </figure>}
      {sense.image && <button type="button" data-variant="quiet" onClick={() => toggleImages(!hideImages)}>{hideImages ? t.card.showImages : t.card.hideImages}</button>}

      <section aria-labelledby="meaning-heading">
        <h2 id="meaning-heading">{t.card.meaning}</h2>
        {showVietnamese ? <p className="meaning-vi">{sense.meaningVi}</p> : <p className="muted">{t.card.hiddenMeaning}</p>}
        <div className="meta-grid">
          <Chip>{(t.pos as Record<string, string>)[sense.posTag] ?? sense.posTag}</Chip>
          {sense.measureWord && <Chip>{t.card.measureWord}: <span lang="zh-Hans">{sense.measureWord}</span></Chip>}
          {sense.register && <Chip>{t.registers[sense.register]}</Chip>}
          <Chip>{sense.level}</Chip>
          {sense.topics.map((topic) => <Chip key={topic}>{(t.topics as Record<string, string>)[topic] ?? topic}</Chip>)}
        </div>
      </section>

      {sense.hanViet && <section aria-labelledby="hanviet-heading">
        <h2 id="hanviet-heading">{t.card.hanViet}</h2>
        <p><span lang="zh-Hans">{sense.headword}</span> → <strong>{sense.hanViet}</strong></p>
        {sense.hanVietNote && <p className="note">{sense.hanVietNote}</p>}
      </section>}

      {sense.falseFriendWarning && <section className="warning-section" aria-labelledby="ff-heading">
        <h2 id="ff-heading">{t.card.falseFriend}</h2>
        <p>{sense.falseFriendWarning}</p>
      </section>}

      <section aria-labelledby="col-heading">
        <h2 id="col-heading">{t.card.collocations}</h2>
        <ul className="phrase-list">{sense.collocations.map((item) => <li key={item.hanzi}>
          <span lang="zh-Hans" className="phrase-hanzi">{item.hanzi}</span>
          {showPinyin && <span className="phrase-pinyin">{item.pinyin}</span>}
          {showVietnamese && <span className="phrase-vi">{item.vietnamese}</span>}
          <AudioButton audio={item.audio} text={item.hanzi} compact />
        </li>)}</ul>
      </section>

      <section aria-labelledby="chunk-heading">
        <h2 id="chunk-heading">{t.card.chunks}</h2>
        <ul className="phrase-list">{sense.chunks.map((item) => <li key={item.hanzi}>
          <span lang="zh-Hans" className="phrase-hanzi">{item.hanzi}</span>
          {showPinyin && <span className="phrase-pinyin">{item.pinyin}</span>}
          {showVietnamese && <span className="phrase-vi">{item.vietnamese}</span>}
          <AudioButton audio={item.audio} text={item.hanzi} compact />
        </li>)}</ul>
      </section>

      <section aria-labelledby="ex-heading">
        <h2 id="ex-heading">{t.card.examples}</h2>
        <ol className="example-list">{sense.examples.map((example) => <li key={example.hanzi}>
          <p className="example-hanzi"><TappableSentence text={example.hanzi} entries={entries} selfId={sense.senseId} /></p>
          {showPinyin && <p className="example-pinyin">{example.pinyin}</p>}
          {showVietnamese && <p className="example-vi">{example.vietnamese}</p>}
          <AudioButton audio={example.audio} text={example.hanzi} compact />
        </li>)}</ol>
        <p className="muted">{t.card.tapHint}</p>
      </section>

      {sense.mnemonicVi && <section aria-labelledby="mn-heading"><h2 id="mn-heading">{t.card.mnemonic}</h2><p>{sense.mnemonicVi}</p></section>}

      {strokeChars.length > 0 && <section aria-labelledby="write-heading">
        <h2 id="write-heading">{t.card.writing}</h2>
        <p>{strokeChars.map((char) => <Link key={char} prefetch={false} className="char-link" lang="zh-Hans" href={"/viet/" + char}>{char}</Link>)}</p>
      </section>}

      {sense.relatedWords && sense.relatedWords.length > 0 && <section aria-labelledby="rel-heading">
        <h2 id="rel-heading">{t.card.related}</h2>
        <ul className="related-list">{sense.relatedWords.map((related) => {
          const entry = names.get(related.senseId);
          return <li key={related.senseId}><Link prefetch={false} href={"/tu/" + related.senseId} lang="zh-Hans">{entry?.headword ?? related.senseId}</Link>
            {" "}<span className="muted">{t.relations[related.relation]}{entry ? " · " + entry.meaning : ""}</span></li>;
        })}</ul>
      </section>}

      <div className="actions-section">
        <button type="button" data-variant={saved ? "secondary" : "primary"} disabled={!state} onClick={toggleSave} aria-pressed={saved}>
          {saved ? t.card.saved : t.card.save}
        </button>
        <a className="external-link" href={"https://youglish.com/pronounce/" + encodeURIComponent(sense.headword) + "/chinese"} target="_blank" rel="noopener noreferrer">
          {t.card.listenMore}<span className="sr-only"> {t.card.externalNote}</span>
        </a>
        <a className="external-link" href={"https://forvo.com/search/" + encodeURIComponent(sense.headword) + "/zh/"} target="_blank" rel="noopener noreferrer">
          {t.card.listenForvo}<span className="sr-only"> {t.card.externalNote}</span>
        </a>
      </div>
      <p className="muted">{t.card.listenMoreHint}</p>
      <p role="status" className="ui-toast">{toast}</p>

      <CatalogReport lessonId="vocab" cardId={sense.senseId} />
      <p><Link prefetch={false} href="/bo-the">{t.card.toDecks}</Link> · <Link prefetch={false} href="/lookup">{t.card.toLookup}</Link></p>
    </article>
  </Card>;
}
