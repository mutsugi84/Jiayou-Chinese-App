"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@jiayou/ui/button";
import { acknowledge, importEvents, readEvents, readProfile, saveEvent, updateProfile } from "@/platform/study-store";
import { audioManifest, pack, type ChoiceId, type StudyEvent } from "@jiayou/lang-zh/lesson";

import { LessonStep, Vocabulary, usePackAudio } from "./lesson";
import { downloadAudio, readDownloadedAudio, removeAudio } from "./download";
import { emptyProfile, goals, planFor, reviewAfter, stepLabels, steps, type Checkpoint } from "./session";

type Screen = "hom-nay" | "ke-hoach" | "bai-hoc" | "phan-hoi";
type Choice = (typeof pack.choices)[number];

export function Study() {
  const [screen, setScreen] = useState<Screen>("hom-nay");
  const [choice, setChoice] = useState<Choice>();
  const [count, setCount] = useState(0);
  const [guestCount, setGuestCount] = useState(0);
  const [syncedCount, setSyncedCount] = useState<number | null>(null);
  const [scope, setScope] = useState("guest");
  const [scopeReady, setScopeReady] = useState(false);
  const [status, setStatus] = useState("");
  const [offlineReady, setOfflineReady] = useState(false);
  const [profile, setProfile] = useState(emptyProfile);
  const [downloadState, setDownloadState] = useState("");
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [audioRefresh, setAudioRefresh] = useState(0);
  const { audioUrl, downloaded } = usePackAudio(readDownloadedAudio, audioRefresh);
  const restored = useRef(false);
  const editing = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const working = useRef(false);
  const currentScope = useRef("guest");
  const changedScreen = useRef(false);
  const [busy, setBusy] = useState(false);

  const navigate = useCallback((next: Screen) => {
    changedScreen.current = true;
    history.replaceState(history.state, "", "#" + next);
    setScreen(next);
  }, []);

  const refresh = useCallback(async (active: string) => {
    const [events, saved] = await Promise.all([readEvents(active), readProfile(active)]);
    if (active !== currentScope.current) return;
    setCount(events.length);
    setProfile(saved);
    setGuestCount(active === "guest" ? 0 : (await readEvents("guest")).length);
  }, []);

  const sync = useCallback(async (active: string) => {
    if (active === "guest" || working.current) return;
    working.current = true;
    setBusy(true);
    try {
      const pending = (await readEvents(active)).filter((item) => item.pending);
      if (!pending.length) return;
      setStatus("Đang đồng bộ…");
      for (let index = 0; index < pending.length; index += 50) {
        const events = pending.slice(index, index + 50).map((item) => item.event);
        const response = await fetch("/api/study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({ scope: active, events }),
        });
        if (response.status === 401 || response.status === 409) {
          setChoice(undefined);
          navigate("hom-nay");
          currentScope.current = "guest";
          setScope("guest");
          setSyncedCount(null);
          await refresh("guest");
          throw new Error("Đăng nhập lại đúng tài khoản để đồng bộ bài đã lưu.");
        }
        if (!response.ok) throw new Error("Đã lưu trên máy. Sẽ đồng bộ khi có kết nối.");
        const { accepted } = await response.json() as { accepted: string[] };
        const confirmed = events.filter(({ id }) => accepted.includes(id));
        await acknowledge(active, confirmed);
        if (confirmed.length !== events.length) throw new Error("Một số lượt chưa được xác nhận. Hãy thử đồng bộ lại.");
      }
      setStatus("Đã đồng bộ.");
      const progress = await fetch("/api/study", { cache: "no-store", signal: AbortSignal.timeout(4000) })
        .then((response) => response.ok ? response.json() : null).catch(() => null);
      if (progress?.scope === active && currentScope.current === active) setSyncedCount(progress.syncedCount ?? null);
    } catch (error) {
      setStatus(error instanceof Error && error.constructor === Error ? error.message : "Đã lưu trên máy. Sẽ đồng bộ khi có kết nối.");
    } finally {
      working.current = false;
      setBusy(false);
    }
  }, [navigate, refresh]);

  useEffect(() => {
    let current = true;
    let checking = false;
    async function open() {
      if (checking || working.current) return;
      checking = true;
      try {
        let active = currentScope.current;
        let accountCount: number | null | undefined;
        try {
          const response = await fetch("/api/study", { cache: "no-store", signal: AbortSignal.timeout(4000) });
          if (response.ok) {
            const session = await response.json() as { scope: string; syncedCount?: number | null };
            active = session.scope;
            accountCount = session.syncedCount ?? null;
          }
        } catch { /* Keep the active session's namespace during a connection failure. */ }
        if (!current || working.current) return;
        if (accountCount !== undefined) setSyncedCount(accountCount);
        const resume = !restored.current && location.hash === "#bai-hoc";
        restored.current = true;
        if (active !== currentScope.current) {
          setCount(0);
          setGuestCount(0);
          setChoice(undefined);
          navigate("hom-nay");
          setStatus("");
          currentScope.current = active;
          setScope(active);
        }
        await refresh(active);
        if (!current) return;
        if (resume && (await readProfile(active)).checkpoint?.revision === pack.revision) navigate("bai-hoc");
        void sync(active);
      } catch {
        if (current) setStatus("Trình duyệt chưa mở được bộ nhớ trên máy.");
      } finally {
        checking = false;
        if (current) setScopeReady(true);
      }
    }
    void open();
    window.addEventListener("online", open);
    window.addEventListener("focus", open);
    return () => {
      current = false;
      window.removeEventListener("online", open);
      window.removeEventListener("focus", open);
    };
  }, [navigate, refresh, sync]);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    let current = true;
    void navigator.serviceWorker.register("/sw.js").then(async () => {
      const registration = await navigator.serviceWorker.ready;
      const channel = new MessageChannel();
      channel.port1.onmessage = ({ data }) => {
        if (current) setOfflineReady(data === "ready");
        channel.port1.close();
      };
      registration.active?.postMessage("cache-shell", [channel.port2]);
    }).catch(() => { /* The study shell remains usable online. */ });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (changedScreen.current) heading.current?.focus();
  }, [screen, profile.checkpoint?.step]);

  useEffect(() => {
    function home() {
      if (location.hash === "#hom-nay") navigate("hom-nay");
    }
    window.addEventListener("hashchange", home);
    return () => window.removeEventListener("hashchange", home);
  }, [navigate]);


  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working.current || editing.current || !checkpoint) return;
    const choiceId = new FormData(event.currentTarget).get("answer") as ChoiceId;
    const answer = pack.choices.find(({ id }) => id === choiceId);
    if (!answer) return;
    working.current = true;
    setBusy(true);
    const attempt: StudyEvent = {
      id: checkpoint.id, packId: pack.id, revision: pack.revision,
      schemaVersion: pack.schemaVersion, choiceId, occurredAt: new Date().toISOString(),
    };
    try {
      await saveEvent(scope, attempt, checkpoint.id);
      setProfile((previous) => ({ ...previous, checkpoint: null }));
      setCount((previous) => previous + 1);
      setStatus("Đã lưu trên máy.");
      setChoice(answer);
      navigate("phan-hoi");
    } catch {
      setStatus("Không lưu được lượt học trên máy. Hãy thử lại.");
      return;
    } finally {
      working.current = false;
      setBusy(false);
    }
    void sync(scope);
  }

  async function importGuest() {
    if (working.current || scope === "guest") return;
    working.current = true;
    setBusy(true);
    try {
      await importEvents(scope, (await readEvents("guest")).map(({ event }) => event));
      await refresh(scope);
    } catch {
      setStatus("Chưa nhập được lượt học khách. Hãy thử lại.");
      return;
    } finally {
      working.current = false;
      setBusy(false);
    }
    void sync(scope);
  }

  const checkpoint = profile.checkpoint?.revision === pack.revision ? profile.checkpoint : null;
  const plan = profile.goal ? planFor(profile.goal, profile.minutes) : null;

  async function saveProfile(change: Parameters<typeof updateProfile>[1]) {
    const active = scope;
    try {
      const saved = await updateProfile(active, change);
      if (currentScope.current === active) setProfile(saved);
      return currentScope.current === active;
    } catch {
      setStatus("Chưa lưu được trên máy. Hãy thử lại.");
      return false;
    }
  }

  async function setup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing.current) return;
    const data = new FormData(event.currentTarget);
    const goal = goals.find(({ id }) => id === data.get("goal"))?.id;
    if (!goal || data.get("minutes") !== "10") return;
    editing.current = true;
    try {
      if (await saveProfile((saved) => ({ ...saved, goal, minutes: 10 }))) navigate("hom-nay");
    } finally {
      editing.current = false;
    }
  }

  async function start() {
    if (editing.current) return;
    if (checkpoint) { navigate("bai-hoc"); return; }
    editing.current = true;
    const next: Checkpoint = { id: crypto.randomUUID(), revision: pack.revision, step: 0, writing: "", scriptAnswer: "" };
    try {
      if (await saveProfile((saved) => ({
        ...saved,
        goal: saved.goal || "communication",
        checkpoint: saved.checkpoint?.revision === pack.revision ? saved.checkpoint : next,
      }))) navigate("bai-hoc");
    } finally {
      editing.current = false;
    }
  }

  function editCheckpoint(patch: Partial<Pick<Checkpoint, "step" | "writing" | "scriptAnswer">>) {
    void saveProfile((saved) => ({
      ...saved,
      checkpoint: saved.checkpoint && saved.checkpoint.id === checkpoint?.id ? { ...saved.checkpoint, ...patch } : saved.checkpoint,
    }));
  }

  function saveTerm(id: string, remembered?: boolean) {
    const now = Date.now();
    void saveProfile((saved) => {
      const previous = saved.reviews[id];
      if (remembered === undefined && previous) return saved;
      if (remembered !== undefined && (!previous || previous.dueAt > now)) return saved;
      return {
        ...saved,
        reviews: { ...saved.reviews, [id]: remembered === undefined
          ? { dueAt: now, rounds: 0 }
          : reviewAfter(previous?.rounds ?? 0, remembered, now) },
      };
    });
  }

  async function manageDownload() {
    if (downloadBusy) return;
    setDownloadBusy(true);
    setDownloadState(downloaded ? "Đang xóa gói…" : "Đang tải và kiểm tra gói…");
    try {
      if (downloaded) await removeAudio();
      else await downloadAudio();
      setAudioRefresh((previous) => previous + 1);
      setDownloadState(downloaded ? "Đã xóa gói audio khỏi máy." : "Đã tải và kiểm tra gói.");
    } catch {
      setDownloadState("Chưa lưu được gói. Hãy kiểm tra mạng hoặc bộ nhớ rồi thử lại.");
    } finally {
      setDownloadBusy(false);
    }
  }

  return (
    <>
      <p className="status">Bản thử local · Học liệu nháp</p>
      {screen === "hom-nay" && <>
        <section id="hom-nay" className="hero">
          <div>
            <p className="eyebrow">Nhập môn</p>
            <h1 ref={heading} tabIndex={-1}>Hôm nay học gì?</h1>
            {plan ? <><h2>{plan.title} · {plan.minutes} phút</h2><p>{plan.explanation}</p>
              <ul>{plan.blocks.map((block) => <li key={block.label}>{block.minutes} phút · {block.label}</li>)}</ul>
            </> : <p>Tập gọi một món và nói đúng số lượng bằng tiếng Trung trong 10 phút.</p>}
            {checkpoint && <p>Điểm dừng đã lưu · {stepLabels[checkpoint.step]}</p>}
            <div className="lesson-actions">
              <Button disabled={!scopeReady} onClick={() => void start()}>{checkpoint ? "Tiếp tục học" : "Học thử bài Gọi món"}</Button>
              <button type="button" className="secondary" disabled={!scopeReady} onClick={() => navigate("ke-hoach")}>{plan ? "Đổi mục tiêu" : "Chọn mục tiêu"}</button>
            </div>
            <p>{scope === "guest" ? "Học với tư cách khách" : "Đang học bằng tài khoản"} · {count} lượt học trên máy</p>
            {scope !== "guest" && syncedCount !== null && <p>{syncedCount} lượt đã đồng bộ trên tài khoản</p>}
            {scope !== "guest" && <div className="account-actions">
              <Button disabled={busy} onClick={() => void sync(scope)}>Đồng bộ</Button>
              {guestCount > 0 && <Button disabled={busy} onClick={() => void importGuest()}>
                Nhập {guestCount} lượt học khách vào tài khoản
              </Button>}
            </div>}
          </div>
          <div className="sample">
            <p lang="zh-Hans">{pack.sample.hanzi}</p>
            <p>{pack.sample.meaning}</p>
          </div>
        </section>
        <section className="card study-extra">
          <h2>Gói Gọi món offline</h2>
          <p>Phiên bản {audioManifest.packRevision} · {Math.ceil(audioManifest.bytes / 1024)} KB audio.</p>
          {offlineReady && downloaded ? <p>Gói đã sẵn sàng học khi mất mạng.</p> :
            downloaded && <p>Audio đã tải. Để lưu cả trang học, mở bản production local.</p>}
          <Button disabled={downloadBusy} onClick={() => void manageDownload()}>{downloaded ? "Xóa gói khỏi máy" : "Tải gói Gọi món"}</Button>
          <p role="status">{downloadState}</p>
        </section>
        {Object.keys(profile.reviews).length > 0 && <div className="study-extra">
          <Vocabulary reviews={profile.reviews} onSave={() => {}} onReview={saveTerm} dueOnly />
        </div>}
      </>}
      {screen === "ke-hoach" && <section className="account">
        <h1 ref={heading} tabIndex={-1}>Chọn kế hoạch học thử</h1>
        <form className="card" onSubmit={(event) => void setup(event)}>
          <fieldset>
            <legend>Bạn học tiếng Trung để làm gì?</legend>
            {goals.map(({ id, label }) => <label className="inline-option" key={id}>
              <input type="radio" name="goal" value={id} defaultChecked={profile.goal === id} required /> {label}
            </label>)}
          </fieldset>
          <fieldset><legend>Thời gian cho buổi học</legend>
            <label className="inline-option"><input type="radio" name="minutes" value="10" defaultChecked /> 10 phút</label>
          </fieldset>
          <Button type="submit">Lưu kế hoạch</Button>
        </form>
      </section>}
      {screen === "bai-hoc" && checkpoint && <section id="bai-hoc">
        <h1 ref={heading} tabIndex={-1}>Gọi món</h1>
        <p className="status">Bước {checkpoint.step + 1}/{steps.length} · {stepLabels[checkpoint.step]}</p>
        <progress value={checkpoint.step + 1} max={steps.length} aria-label="Tiến độ bài Gọi món" />
        <LessonStep key={checkpoint.step} checkpoint={checkpoint} audioUrl={audioUrl} reviews={profile.reviews}
          onSave={saveTerm} onScript={(scriptAnswer) => editCheckpoint({ scriptAnswer })}
          onWrite={(writing) => editCheckpoint({ writing })} onSubmit={(event) => void submit(event)} busy={busy} />
        <div className="lesson-actions">
          {checkpoint.step > 0 && <button type="button" className="secondary" onClick={() => editCheckpoint({ step: checkpoint.step - 1 })}>Bước trước</button>}
          {checkpoint.step < steps.length - 1 && <Button onClick={() => editCheckpoint({ step: checkpoint.step + 1 })}>Bước tiếp theo</Button>}
          <button type="button" className="secondary" onClick={() => navigate("hom-nay")}>Lưu và về Hôm nay</button>
        </div>
      </section>}
      {screen === "phan-hoi" && choice && <section id="phan-hoi" aria-labelledby="feedback-title">
        <h1 id="feedback-title" ref={heading} tabIndex={-1}>Phản hồi</h1>
        <div className="card">
          <h2>{choice.id === pack.answerId ? "Bạn gọi đúng món!" : "Thử lại câu gọi món"}</h2>
          <p>{choice.feedback}</p>
          <p className="hanzi" lang="zh-Hans">{pack.choices.find(({ id }) => id === pack.answerId)?.text}</p>
          <p lang="zh-Latn-pinyin">{pack.answerPinyin}</p>
          <p>Lần sau, hãy thay món hoặc số lượng và nói lại câu trước khi xem đáp án.</p>
          <div className="lesson-actions">
            <Button onClick={() => void start()}>Học lại</Button>
            <button type="button" className="secondary" onClick={() => navigate("hom-nay")}>Về Hôm nay</button>
          </div>
        </div>
      </section>}
      <p role="status">{status}</p>
    </>
  );
}
