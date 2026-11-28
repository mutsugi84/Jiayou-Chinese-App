"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@jiayou/ui/button";
import { audioManifest, dialogue, terms, pack, checkWriting } from "@jiayou/lang-zh/lesson";
import { CharacterPractice, Recording } from "./practice";
import type { Checkpoint, Profile } from "./session";

function Listen({ audioUrl }: { audioUrl: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const stopAt = useRef<number | null>(null);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  const [answer, setAnswer] = useState("");
  const [pinyin, setPinyin] = useState(false);
  const [translation, setTranslation] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const active = audioManifest.cues.findIndex(({ start, end }) => time >= start && time < end);

  return <div className="card">
    <h2>Nghe hội thoại</h2>
    <p>Chú ý khách gọi bao nhiêu cốc trà và tổng giá. Audio giọng tổng hợp nháp.</p>
    <audio ref={audio} src={audioUrl} controls preload="metadata" aria-label="Hội thoại Gọi món"
      onError={() => setFailed(true)} onCanPlay={() => setFailed(false)}
      onTimeUpdate={(event) => {
        const player = event.currentTarget;
        setTime(player.currentTime);
        if (stopAt.current !== null && player.currentTime >= stopAt.current) {
          stopAt.current = null;
          player.pause();
        }
      }} />
    {failed && <p role="status">Chưa phát được audio. Mở lời thoại để tiếp tục hoặc tải gói khi có mạng.</p>}
    <fieldset>
      <legend>Khách gọi bao nhiêu cốc trà và trả bao nhiêu?</legend>
      <div className="lesson-actions">
        {["1 cốc · 18 tệ", "2 cốc · 18 tệ", "1 cốc · 8 tệ"].map((option) =>
          <Button key={option} aria-pressed={option === answer} onClick={() => setAnswer(option)}>{option}</Button>)}
      </div>
    </fieldset>
    {answer && <p role="status">{answer.startsWith("1 cốc · 18") ? "Đúng. 一杯茶 là một cốc trà, 十八块 là 18 tệ." : "Thử nghe lại lượt gọi món và lượt báo giá."}</p>}
    <label className="inline-option"><input type="checkbox" checked={transcript} onChange={(e) => setTranscript(e.target.checked)} /> Hiện lời thoại</label>
    {(transcript || failed) && <>
      <div className="lesson-actions">
        <label className="inline-option"><input type="checkbox" checked={pinyin} onChange={(e) => setPinyin(e.target.checked)} /> Pinyin</label>
        <label className="inline-option"><input type="checkbox" checked={translation} onChange={(e) => setTranslation(e.target.checked)} /> Tiếng Việt</label>
      </div>
      <ol className="transcript">{dialogue.map((line, index) => <li key={line.hanzi} className={index === active && !failed ? "active-cue" : undefined}>
        <div><strong>{line.speaker}</strong><br /><span lang="zh-Hans">{line.hanzi}</span>
          {pinyin && <div lang="zh-Latn-pinyin">{line.pinyin}</div>}
          {translation && <div>{line.meaning}</div>}
        </div>
        <Button disabled={failed} aria-label={"Nghe lượt " + (index + 1)} onClick={() => {
          if (!audio.current) return;
          stopAt.current = audioManifest.cues[index].end;
          audio.current.currentTime = audioManifest.cues[index].start;
          void audio.current.play().catch(() => setFailed(true));
        }}>Nghe lượt {index + 1}</Button>
      </li>)}</ol>
    </>}
  </div>;
}

export function Vocabulary({ reviews, onSave, onReview, dueOnly = false }: {
  reviews: Profile["reviews"];
  onSave: (id: string) => void;
  onReview: (id: string, remembered: boolean) => void;
  dueOnly?: boolean;
}) {
  const [revealed, setRevealed] = useState<string>();
  const [notice, setNotice] = useState("");
  const [shownAt] = useState(() => Date.now());
  const list = dueOnly ? terms.filter(({ id }) => reviews[id] && reviews[id].dueAt <= shownAt) : terms;
  return <div className="card">
    <h2>{dueOnly ? "Ôn đến hạn" : "Cụm từ trong bài"}</h2>
    {list.length === 0 && <p>Chưa có cụm nào đến hạn.</p>}
    {list.map((term) => <details key={term.id} open={dueOnly || undefined}>
      <summary><span lang="zh-Hans">{term.hanzi}</span></summary>
      <p>Dùng trong câu <span lang="zh-Hans">{dialogue[term.cue].hanzi}</span></p>
      {dueOnly && revealed !== term.id ?
        <Button onClick={() => setRevealed(term.id)}>Xem nghĩa</Button> :
        <>
          <p><span lang="zh-Latn-pinyin">{term.pinyin}</span> · {term.meaning}. {term.use}</p>
          {dueOnly ? <div className="lesson-actions">
            <Button onClick={() => { onReview(term.id, false); setRevealed(undefined); setNotice("Đã hẹn ôn lại sau 10 phút."); }}>Chưa nhớ</Button>
            <Button onClick={() => { onReview(term.id, true); setRevealed(undefined); setNotice("Đã xếp lịch ôn tiếp theo."); }}>Đã nhớ</Button>
          </div> : <Button disabled={!!reviews[term.id]} onClick={() => onSave(term.id)}>{reviews[term.id] ? "Đã lưu" : "Lưu để ôn"}</Button>}
        </>}
    </details>)}
    <p role="status">{notice}</p>
  </div>;
}

export function LessonStep({ checkpoint, audioUrl, reviews, onSave, onScript, onWrite, onSubmit, busy }: {
  checkpoint: Checkpoint;
  audioUrl: string;
  reviews: Profile["reviews"];
  onSave: (id: string) => void;
  onScript: (value: string) => void;
  onWrite: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
}) {
  const [writingResult, setWritingResult] = useState("");
  switch (checkpoint.step) {
    case 0: return <Listen audioUrl={audioUrl} />;
    case 1: return <Vocabulary reviews={reviews} onSave={onSave} onReview={() => {}} />;
    case 2: return <CharacterPractice />;
    case 3: return <div className="card">
      <h2>Gọi một bát mì</h2>
      <p lang="zh-Hans">{dialogue[0].hanzi}</p>
      <Recording />
      <details>
        <summary>Tập theo kịch bản</summary>
        <p>Chọn câu đáp cho nhân viên.</p>
        <div className="lesson-actions">
          {["请给我一碗面。", "一共多少钱？"].map((line) =>
            <Button key={line} aria-pressed={checkpoint.scriptAnswer === line} onClick={() => onScript(line)}><span lang="zh-Hans">{line}</span></Button>)}
        </div>
        {checkpoint.scriptAnswer && <p role="status">{checkpoint.scriptAnswer === "请给我一碗面。" ? "Đúng. Hãy thử nói câu đó một lần." : "Đây là câu hỏi giá. Hãy thử câu gọi mì."}</p>}
      </details>
    </div>;
    case 4: return <div className="card">
      <h2>Viết yêu cầu đổi món</h2>
      <p>Bạn đã gọi mì và muốn đổi sang cơm. Viết một câu tiếng Trung để nhờ nhân viên đổi món.</p>
      <form onSubmit={(event) => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("request") ?? "");
        setWritingResult(checkWriting(value)
          ? "Câu của bạn nêu rõ món cũ và món thay thế. Nếu cần, thêm 请 để nói lịch sự hơn."
          : "Hãy kiểm xem câu có món cũ 面, động từ 换成 và món mới 米饭. Mở câu mẫu để tự đối chiếu nếu bạn dùng cách diễn đạt khác.");
      }}>
        <label className="field">Câu của bạn<textarea name="request" lang="zh-Hans" maxLength={300} rows={3}
          defaultValue={checkpoint.writing} onChange={(e) => { onWrite(e.target.value); setWritingResult(""); }} required /></label>
        <Button type="submit">Kiểm tra câu viết</Button>
      </form>
      {writingResult && <p role="status">{writingResult}</p>}
      <details><summary>Câu mẫu và nghĩa</summary><p lang="zh-Hans">请把面换成米饭。</p><p>Xin đổi mì thành cơm.</p></details>
    </div>;
    default: return <form className="card" onSubmit={onSubmit}>
      <fieldset><legend>{pack.prompt}</legend>
        <div id="choices">{pack.choices.map((item) =>
          <label key={item.id}><input type="radio" name="answer" value={item.id} required />
            <span lang="zh-Hans">{item.text}</span></label>,
        )}</div>
      </fieldset>
      <Button type="submit" disabled={busy}>Xem phản hồi</Button>
    </form>;
  }
}

export function usePackAudio(read: () => Promise<Blob | null>, refresh: number) {
  const [localUrl, setLocalUrl] = useState("");
  useEffect(() => {
    let current = true;
    let url: string | undefined;
    void read().then((blob) => {
      if (!current) return;
      url = blob ? URL.createObjectURL(blob) : undefined;
      setLocalUrl(url ?? "");
    }).catch(() => { if (current) setLocalUrl(""); });
    return () => { current = false; if (url) URL.revokeObjectURL(url); };
  }, [read, refresh]);
  return { audioUrl: localUrl || audioManifest.path, downloaded: !!localUrl };
}
