"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/ui/button";
import { acknowledge, importEvents, readEvents, saveEvent } from "@/platform/study-store";
import { pack, type ChoiceId, type StudyEvent } from "./pack";

type Screen = "hom-nay" | "bai-hoc" | "phan-hoi";
type Choice = (typeof pack.choices)[number];

export function Study() {
  const [screen, setScreen] = useState<Screen>("hom-nay");
  const [choice, setChoice] = useState<Choice>();
  const [count, setCount] = useState(0);
  const [guestCount, setGuestCount] = useState(0);
  const [scope, setScope] = useState("guest");
  const [scopeReady, setScopeReady] = useState(false);
  const [status, setStatus] = useState("");
  const [offlineReady, setOfflineReady] = useState(false);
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
    setCount((await readEvents(active)).length);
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
        try {
          const response = await fetch("/api/study", { cache: "no-store", signal: AbortSignal.timeout(4000) });
          if (response.ok) active = (await response.json()).scope;
        } catch { /* Keep the active session's namespace during a connection failure. */ }
        if (!current || working.current) return;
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
        if (current) void sync(active);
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
  }, [screen]);

  useEffect(() => {
    function home() {
      if (location.hash === "#hom-nay") navigate("hom-nay");
    }
    window.addEventListener("hashchange", home);
    return () => window.removeEventListener("hashchange", home);
  }, [navigate]);


  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working.current) return;
    const choiceId = new FormData(event.currentTarget).get("answer") as ChoiceId;
    const answer = pack.choices.find(({ id }) => id === choiceId);
    if (!answer) return;
    working.current = true;
    setBusy(true);
    const attempt: StudyEvent = {
      id: crypto.randomUUID(), packId: pack.id, revision: pack.revision,
      schemaVersion: pack.schemaVersion, choiceId, occurredAt: new Date().toISOString(),
    };
    try {
      await saveEvent(scope, attempt);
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

  return (
    <>
      <p className="status">Bản thử local · Học liệu nháp</p>
      {screen === "hom-nay" && <section id="hom-nay" className="hero">
        <div>
          <p className="eyebrow">Nhập môn</p>
          <h1 ref={heading} tabIndex={-1}>Hôm nay học gì?</h1>
          <p>Tập gọi một món và nói đúng số lượng bằng tiếng Trung.</p>
          <Button disabled={!scopeReady} onClick={() => navigate("bai-hoc")}>Học thử bài Gọi món</Button>
          <p>{scope === "guest" ? "Học với tư cách khách" : "Đang học bằng tài khoản"} · {count} lượt học trên máy</p>
          {offlineReady && <p>Đã sẵn sàng mở bài này khi mất mạng.</p>}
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
      </section>}
      {screen === "bai-hoc" && <section id="bai-hoc">
        <h1 ref={heading} tabIndex={-1}>Gọi món</h1>
        <div className="card">
          <h2>Câu mẫu</h2>
          <p className="hanzi" lang="zh-Hans">{pack.sample.hanzi}</p>
          <details><summary>Pinyin</summary><p lang="zh-Latn-pinyin">{pack.sample.pinyin}</p></details>
          <details><summary>Nghĩa tiếng Việt</summary><p>{pack.sample.meaning}</p></details>
        </div>
        <form className="card" onSubmit={submit}>
          <fieldset>
            <legend>{pack.prompt}</legend>
            <div id="choices">{pack.choices.map((item) =>
              <label key={item.id}><input type="radio" name="answer" value={item.id} required />
                <span lang="zh-Hans">{item.text}</span></label>,
            )}</div>
          </fieldset>
          <Button type="submit" disabled={busy}>Xem phản hồi</Button>
        </form>
      </section>}
      {screen === "phan-hoi" && choice && <section id="phan-hoi">
        <h1 ref={heading} tabIndex={-1}>Phản hồi</h1>
        <div className="card">
          <h2>{choice.id === pack.answerId ? "Bạn gọi đúng món!" : "Thử lại câu gọi món"}</h2>
          <p>{choice.feedback}</p>
          <p className="hanzi" lang="zh-Hans">{pack.choices.find(({ id }) => id === pack.answerId)?.text}</p>
          <p lang="zh-Latn-pinyin">{pack.answerPinyin}</p>
          <Button onClick={() => navigate("bai-hoc")}>Học lại</Button>{" "}
          <Button onClick={() => navigate("hom-nay")}>Về Hôm nay</Button>
        </div>
      </section>}
      <p role="status">{status}</p>
    </>
  );
}
