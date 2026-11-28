import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";

const emailOrigin = "http://127.0.0.1:3000";
const origin = process.env.JIAYOU_TEST_ORIGIN ?? emailOrigin;
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
const mailpit = "http://127.0.0.1:55324";
const api = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
assert.ok(api === "http://127.0.0.1:55321" && key, "Configure the Jiayou local Supabase stack first.");
const profile = resolve(".jiayou-preview", "g1-edge-" + Date.now());
const browser = spawn(process.env.JIAYOU_EDGE_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", [
  "--headless=new", "--no-first-run", "--disable-gpu", "--remote-debugging-port=0",
  "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
  "--user-data-dir=" + profile, "about:blank",
], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, label) {
  for (let i = 0; i < 120; i++) {
    try { const value = await fn(); if (value) return value; } catch {}
    await wait(150);
  }
  throw new Error("Timeout: " + label);
}
try {
  const port = await until(async () => (await readFile(resolve(profile, "DevToolsActivePort"), "utf8")).split(/\s/)[0], "Edge startup");
  const [page] = (await (await fetch("http://127.0.0.1:" + port + "/json/list")).json()).filter((x) => x.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await once(ws, "open");
  try {
    let next = 0;
    const pending = new Map();
    ws.onmessage = ({ data }) => {
      const msg = JSON.parse(data);
      if (!pending.has(msg.id)) return;
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(msg.error) : resolve(msg.result);
    };
    const c = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++next; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
    });
    const run = async (expression) => {
      const result = await c("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      assert.ok(!result.exceptionDetails, result.exceptionDetails?.text);
      return result.result.value;
    };
    const has = (str) => run("document.body.innerText.includes(" + JSON.stringify(str) + ")");
    const see = (str) => until(() => has(str), str);
    const nav = (path) => c("Page.navigate", { url: new URL(path, origin).href });
    const button = async (label) => until(() => run("(() => { const b = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(" +
      JSON.stringify(label) + ") && !b.disabled && b.getClientRects().length); if (!b) return false; b.click(); return true; })()"), label);
    const set = (name, value) => run("document.querySelector('[name=" + name + "]').value = " + JSON.stringify(value));
    const password = "TestJiayou!23";
    const updated = "TestJiayou!24";
    const emailA = "jiayou-a-" + Date.now() + "@example.com";
    const emailB = "jiayou-b-" + Date.now() + "@example.com";
    async function mailLink(email, subject) {
      const id = await until(async () => {
        const response = await fetch(mailpit + "/api/v1/messages");
        const { messages } = await response.json();
        return messages?.find((item) => item.Subject === subject && item.To.some((to) => to.Address === email))?.ID;
      }, subject);
      const { HTML } = await (await fetch(mailpit + "/api/v1/message/" + id)).json();
      const link = HTML.match(/href="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
      assert.ok(link && link.startsWith(emailOrigin + "/auth/confirm?"));
      const callback = new URL(link);
      return callback.pathname + callback.search;
    }
    async function signup(email) {
      await nav("/tai-khoan?mode=register");
      await see("Đăng ký");
      await until(() => run("!!document.querySelector('input[name=password][autocomplete=new-password]')"), "register form");
      await set("email", email);
      await set("password", password);
      await button("Đăng ký");
      await see("Nếu địa chỉ email đủ điều kiện");
      await nav(await mailLink(email, "Xác thực email Jiayou Chinese"));
      await see(email);
    }
    async function logout() {
      await nav("/tai-khoan");
      await button("Đăng xuất");
      await see("Học với tư cách khách");
    }
    async function login(email, secret) {
      await nav("/tai-khoan");
      await until(() => run("!!document.querySelector('input[autocomplete=current-password]')"), "login form");
      await set("email", email);
      await set("password", secret);
      await button("Đăng nhập");
      await see("Đang học bằng tài khoản");
    }
    async function submit(choice) {
      await button("Học thử bài Gọi món");
      await advanceToTransfer();
      await finish(choice);
    }
    async function nextStep(number) {
      await button("Bước tiếp theo");
      await see("Bước " + number + "/6");
    }
    async function advanceToTransfer() {
      await see("Bước 1/6");
      for (let step = 2; step <= 6; step++) await nextStep(step);
    }
    async function finish(choice) {
      await run("document.querySelector('input[value=" + choice + "]').click()");
      await button("Xem phản hồi");
      await see("Phản hồi");
    }
    async function token(email, secret) {
      const r = await fetch(api + "/auth/v1/token?grant_type=password", {
        method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: secret }),
      });
      assert.equal(r.status, 200);
      return r.json();
    }
    const rest = (auth, suffix = "", init = {}) => fetch(api + "/rest/v1/study_events" + suffix, {
      ...init, headers: { ...init.headers, apikey: key, ...(auth ? { Authorization: "Bearer " + auth } : {}) },
    });

    await c("Page.enable");
    await c("Network.enable");
    await c("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    await nav("/today");
    await see("Học với tư cách khách");
    await button("Chọn mục tiêu");
    await see("Chọn kế hoạch học thử");
    await run("document.querySelector('input[value=travel]').click()");
    await button("Lưu kế hoạch");
    await see("Gọi món · 10 phút");
    await see("Chú ý số lượng, giá");
    await c("Network.setBlockedURLs", { urls: ["*/packs/goi-mon-r2.wav"] });
    await button("Tải gói Gọi món");
    await see("Chưa lưu được gói");
    await c("Network.setBlockedURLs", { urls: [] });
    await button("Tải gói Gọi món");
    await see("Gói đã sẵn sàng học khi mất mạng.");
    await run("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Học thử bài Gọi món')).focus()");
    await c("Input.dispatchKeyEvent", { type:"keyDown", key:" ", code:"Space", windowsVirtualKeyCode:32 });
    await c("Input.dispatchKeyEvent", { type:"keyUp", key:" ", code:"Space", windowsVirtualKeyCode:32 });
    await see("Bước 1/6");
    await run("document.querySelector('input[type=checkbox]').click()");
    await button("Nghe lượt 4");
    await until(() => run("document.querySelector('audio').currentTime > 0 && !document.querySelector('audio').paused"), "cue audio");
    await button("1 cốc · 18 tệ");
    await see("Đúng. 一杯茶");
    await nextStep(2);
    await run("document.querySelectorAll('details')[1].querySelector('summary').click()");
    await button("Lưu để ôn");
    await until(() => run("[...document.querySelectorAll('button')].some(b => b.disabled && b.textContent === 'Đã lưu')"), "saved vocabulary");
    await nextStep(3);
    const stroke = await run("(() => { const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}; })()");
    const point = (x, y) => ({ x: stroke.x + x * stroke.w, y: stroke.y + y * stroke.h });
    await c("Input.dispatchMouseEvent", { type:"mousePressed", button:"left", clickCount:1, ...point(.18,.26) });
    await c("Input.dispatchMouseEvent", { type:"mouseMoved", buttons:1, ...point(.40,.26) });
    await c("Input.dispatchMouseEvent", { type:"mouseReleased", button:"left", clickCount:1, ...point(.51,.26) });
    await see("1/8 nét");
    await nextStep(4);
    await button("Ghi âm");
    await see("Đang ghi âm");
    await wait(350);
    await button("Dừng ghi âm");
    await until(() => run("document.querySelector('audio[aria-label^=\"Nghe lại\"]')?.src.startsWith('blob:')"), "microphone playback");
    await run("document.querySelector('details').open = true");
    await button("请给我一碗面。");
    await see("Hãy thử nói câu đó");
    await nextStep(5);
    await run("document.querySelector('textarea').focus()");
    await c("Input.insertText", { text:"请把面换成米饭。" });
    await button("Kiểm tra câu viết");
    await see("Câu của bạn nêu rõ");
    await c("Page.reload");
    await see("Bước 5/6");
    await until(() => run("document.querySelector('textarea')?.value === '请把面换成米饭。'"), "saved writing");
    await nextStep(6);
    await finish("one-tea");
    await see("Thử lại câu gọi món");
    await button("Học lại");
    await advanceToTransfer();
    await finish("two-teas");
    await see("Bạn gọi đúng món!");
    await button("Về Hôm nay");
    await see("2 lượt học trên máy");
    await see("Gói đã sẵn sàng học khi mất mạng.");
    await see("Ôn đến hạn");
    await button("Xem nghĩa");
    await button("Đã nhớ");
    await see("Chưa có cụm nào đến hạn.");
    assert.ok(await run("document.documentElement.scrollWidth <= innerWidth"));
    const offline = (value) => c("Network.emulateNetworkConditions", {
      offline: value, latency: 0, downloadThroughput: value ? 0 : -1, uploadThroughput: value ? 0 : -1,
    });
    await offline(true);
    await c("Page.reload");
    await see("2 lượt học trên máy");
    await button("Học thử bài Gọi món");
    await see("Bước 1/6");
    await until(() => run("document.querySelector('audio')?.src.startsWith('blob:') && document.querySelector('audio').duration > 10"), "verified offline audio");
    await advanceToTransfer();
    await finish("two-teas");
    await see("Bạn gọi đúng món!");
    await offline(false);
    console.log("G2 guest plan, 375 px, keyboard, listening cues, vocabulary review, handwriting, mock microphone, writing restore, verified download and cold offline: pass");

    await c("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await signup(emailA);
    await nav("/");
    await see("Nhập 3 lượt học khách vào tài khoản");
    assert.ok(await run("document.documentElement.scrollWidth <= innerWidth"));
    await button("Nhập 3 lượt học khách vào tài khoản");
    await see("Đã đồng bộ.");
    await offline(true);
    await submit("two-teas");
    await see("Sẽ đồng bộ khi có kết nối.");
    await offline(false);
    await see("Đã đồng bộ.");
    const a = await token(emailA, password);
    const response = await rest(a.access_token);
    assert.equal(response.status, 200);
    const rows = await response.json();
    assert.equal(rows.length, 4);
    const row = rows[0];
    const duplicate = await run("fetch('/api/study',{method:'POST',headers:{'Content-Type':'application/json'},body:" + JSON.stringify(JSON.stringify({
      scope: a.user.id, events: [{ id: row.event_id, packId: row.pack_id, revision: 1,
        schemaVersion: row.schema_version, choiceId: row.choice_id, occurredAt: new Date(row.occurred_at).toISOString() }],
    })) + "}).then(r=>r.status)");
    assert.equal(duplicate, 200);
    assert.equal((await (await rest(a.access_token)).json()).length, 4);
    console.log("Account import, offline outbox, reconnect, duplicate replay and 1440 px: pass");

    await logout();
    assert.ok((await rest(null)).status >= 400);
    await c("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
    await login(emailA, password);
    await see("Đang học bằng tài khoản · 0 lượt học trên máy");
    await see("4 lượt đã đồng bộ trên tài khoản");
    await logout();
    console.log("Account progress visible with browser data cleared: pass");
    await signup(emailB);
    await nav("/");
    await see("Đang học bằng tài khoản · 0 lượt học trên máy");
    const b = await token(emailB, password);
    assert.deepEqual(await (await rest(b.access_token, "?user_id=eq." + a.user.id)).json(), []);
    assert.ok((await rest(b.access_token, "?user_id=eq." + a.user.id, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ choice_id: "one-tea" }),
    })).status >= 400);
    assert.ok((await rest(b.access_token, "", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(Object.entries(row).filter(([k]) => k !== "received_at")), event_id: randomUUID() }),
    })).status >= 400);
    console.log("Email confirmation for A/B, guest and A/B RLS isolation: pass");

    await logout();
    await nav("/tai-khoan?mode=recover");
    await see("Gửi email khôi phục");
    await set("email", emailB);
    await button("Gửi email khôi phục");
    await see("Nếu địa chỉ email đủ điều kiện");
    await nav(await mailLink(emailB, "Đặt lại mật khẩu Jiayou Chinese"));
    await see("Đặt mật khẩu mới");
    await set("password", updated);
    await button("Đặt mật khẩu mới");
    await see("Đã cập nhật mật khẩu.");
    await logout();
    await login(emailB, updated);
    console.log("Mailpit password recovery, logout, password sign-in: pass");
  } finally { ws.close(); }
} finally { browser.kill(); }
