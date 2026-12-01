import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import axe from "axe-core";

const origin = process.env.JIAYOU_TEST_ORIGIN ?? "http://127.0.0.1:3000";
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
const profile = resolve(".jiayou-preview", "p1-025-edge-" + Date.now());
const edgePath = process.env.JIAYOU_EDGE_PATH ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browser = spawn(edgePath, [
  "--headless=new", "--no-first-run", "--disable-gpu", "--disable-crash-reporter",
  "--disable-breakpad", "--remote-debugging-port=0",
  "--user-data-dir=" + profile, "about:blank",
], { stdio: "ignore" });

const wait = (ms) => new Promise((resolveWait) => setTimeout(resolveWait, ms));
async function until(read, label) {
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      const value = await read();
      if (value) return value;
    } catch {}
    await wait(150);
  }
  throw new Error("Timeout: " + label);
}

try {
  const port = await until(async () => (
    await readFile(resolve(profile, "DevToolsActivePort"), "utf8")
  ).split(/\s/)[0], "Edge startup");
  const pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const target = pages.find((item) => item.type === "page");
  assert.ok(target, "Edge must expose a page target.");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await once(socket, "open");

  try {
    let nextId = 0;
    const pending = new Map();
    socket.addEventListener("message", ({ data }) => {
      const message = JSON.parse(data);
      if (!pending.has(message.id)) return;
      const { resolve: resolveCall, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(message.error) : resolveCall(message.result);
    });

    function call(method, params = {}) {
      return new Promise((resolveCall, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve: resolveCall, reject });
        socket.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evaluate(expression) {
      const result = await call("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      assert.ok(!result.exceptionDetails, result.exceptionDetails?.text);
      return result.result.value;
    }

    await call("Page.enable");
    await call("Runtime.enable");
    await call("Page.navigate", { url: origin + "/" });
    await until(() => evaluate("document.readyState === 'complete'"), "home route");
    await evaluate("localStorage.setItem('jiayou-theme', 'light')");

    if (process.env.JIAYOU_CHECK_FRICTION === "1") {
      for (const route of ["/lesson", "/review"]) {
        await call("Page.navigate", { url: origin + "/" });
        await until(() => evaluate("location.pathname === '/' && document.readyState === 'complete'"), "home route");
        const clicked = await evaluate(`(() => {
          const link = document.querySelector(${JSON.stringify(`nav.home-actions a[href="${route}"]`)});
          if (!link) return false;
          link.click();
          return true;
        })()`);
        assert.ok(clicked, "Home action missing: " + route);
        await until(
          () => evaluate(`location.pathname === ${JSON.stringify(route)} && Boolean(document.querySelector('h1'))`),
          "home action navigation to " + route,
        );
        const heading = await evaluate("document.querySelector('h1').textContent.trim()");
        console.log(`friction: / -> ${route}, 1 activation to route; heading: ${heading}`);
      }
    }

    if (process.env.JIAYOU_CHECK_DRAFT_LESSON === "1") {
      const draft = JSON.parse(await readFile(
        new URL("../apps/web/src/modules/phase1/person-lesson.vi.json", import.meta.url), "utf8",
      ));
      await call("Page.navigate", { url: origin + "/lesson" });
      await until(() => evaluate("Boolean(document.getElementById('p1-person-title'))"), "draft lesson");
      async function clickButton(label) {
        assert.ok(await until(() => evaluate(`(() => {
          const button = [...document.querySelectorAll("main button")].find(
            (element) => !element.disabled && element.textContent.trim() === ${JSON.stringify(label)}
          );
          if (!button) return false;
          button.click();
          return true;
        })()`), "button " + label));
      }
      await until(() => evaluate(`(() => {
        if (document.querySelector("main h2")) return true;
        const start = [...document.querySelectorAll("main button")]
          .find((element) => element.textContent.trim() === ${JSON.stringify(draft.start)});
        start?.click();
        return false;
      })()`), "draft hydration and start");
      assert.equal(await evaluate(`(() => {
        const term = document.querySelector('main details');
        term.querySelector('summary').click();
        return term.open && term.textContent.includes('CC-CEDICT') && term.textContent.includes('Unihan');
      })()`), true);
      for (const [index, question] of [...draft.questions, draft.questions[0]].entries()) {
        await until(() => evaluate(`document.querySelector("main h2")?.textContent === ${JSON.stringify(question.prompt)}`), question.id);
        const choice = index === 0 ? 1 : question.answer;
        await clickButton(question.choices[choice]);
        await clickButton(draft.next);
        if (index === 0) {
          await until(() => evaluate(`document.querySelector("main h2")?.textContent === ${JSON.stringify(draft.questions[1].prompt)}`), "second question saved");
          await call("Page.navigate", { url: origin + "/" });
          await until(() => evaluate("location.pathname === '/' && Boolean(document.querySelector('nav.home-actions'))"), "home after first answer");
          await evaluate("document.querySelector('nav.home-actions a[href=\"/lesson\"]').click()");
        }
      }
      await until(() => evaluate(`document.querySelector("main").textContent.includes(${JSON.stringify(draft.summary)})`), "draft summary");
      console.log("draft lesson: all 8 questions, retry of one missed answer, and summary passed");
      await call("Page.navigate", { url: origin + "/review" });
      await clickButton(draft.reveal);
      await clickButton(draft.good);
      await until(() => evaluate(`document.querySelector("main").textContent.includes(${JSON.stringify(draft.reviewEmpty)})`), "card scheduled");
      await call("Page.navigate", { url: origin + "/progress" });
      await until(() => evaluate("Array.from(document.querySelectorAll('main dd')).map(e => e.textContent).join(',') === '1,1'"), "saved progress");
      console.log("Phase 1 draft: reload checkpoint, FSRS rating, and persisted progress passed");

      if (process.env.JIAYOU_TEST_MAGIC_LINK === "1") {
        assert.equal(origin, "http://127.0.0.1:3000");
        const mailbox = "jiayou-phase1-" + Date.now();
        const email = mailbox + "@example.test";
        await call("Page.navigate", { url: origin + "/tai-khoan" });
        await until(() => evaluate(`(() => {
          const email = document.querySelector('input[name="email"]');
          if (!email) return false;
          email.value = ${JSON.stringify(email)};
          return true;
        })()`), "email form");
        await clickButton("Gửi liên kết đăng nhập");
        const mailBase = "http://127.0.0.1:55324/api/v1";
        const message = await until(async () => {
          const result = await fetch(mailBase + "/messages");
          if (!result.ok) return false;
          const { messages } = await result.json();
          return messages.find(({ To }) => To.some(({ Address }) => Address === email));
        }, "Jiayou local magic-link email");
        const detail = await fetch(mailBase + "/message/" + encodeURIComponent(message.ID)).then((response) => response.json());
        const link = (detail.HTML || detail.Text).match(/http:\/\/127\.0\.0\.1:(?:3000|55321)\/[^"\s<>\\]+/)?.[0]
          ?.replaceAll("&amp;", "&");
        assert.ok(link, "Local email did not contain a Jiayou link.");
        await call("Page.navigate", { url: link });
        await until(() => evaluate("Boolean(document.querySelector('input[name=\"displayName\"]'))"), "authenticated Jiayou account");
        await clickButton(draft.importButton);
        await until(() => evaluate(`document.querySelector("main").textContent.includes(${JSON.stringify(draft.importStatus.done)})`), "saved guest milestone");
        console.log("Phase 1 local: guest lesson, delivered magic link, authenticated account and saved milestone passed");
        await evaluate("document.querySelector('input[name=\"displayName\"]').value = 'Mutsugi'");
        await clickButton("Lưu tên gọi");
        await until(() => evaluate("location.pathname === '/' && document.querySelector('#home-title')?.textContent === 'Chào Mutsugi! Tớ chúc cậu thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!'"), "exact named greeting");
        console.log("Phase 1 local: onboarding name persisted and appeared in home greeting");
      }
    }

    const routes = ["/", "/today", "/lesson", "/review", "/lookup", "/progress", "/tai-khoan", "/offline"];
    const failures = [];

    for (const theme of ["light", "dark"]) {
      await evaluate(`localStorage.setItem('jiayou-theme', ${JSON.stringify(theme)})`);
      for (const route of routes) {
        await call("Page.navigate", { url: new URL(route, origin).href });
        await until(
          () => evaluate(`document.readyState === 'complete' && document.documentElement.dataset.theme === ${JSON.stringify(theme)}`),
          `${theme} ${route}`,
        );
        await evaluate(axe.source);
        const routeFailures = await evaluate(`axe.run(document).then(({ violations }) => violations
          .filter(({ impact }) => impact === "serious" || impact === "moderate")
          .map(({ id, impact, description, nodes }) => ({
            id, impact, description,
            targets: nodes.map(({ target }) => target),
          })))`);
        failures.push(...routeFailures.map((failure) => ({ route, theme, ...failure })));
        console.log(`${theme} ${route}: ${routeFailures.length} serious/moderate axe violations`);
      }
    }

    assert.deepEqual(failures, [], JSON.stringify(failures, null, 2));
  } finally {
    socket.close();
  }
} finally {
  if (browser.exitCode === null) {
    browser.kill();
    await once(browser, "exit");
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      await rm(profile, { recursive: true, force: true });
      break;
    } catch (error) {
      if (error.code !== "EBUSY" || attempt === 9) throw error;
      await wait(500);
    }
  }
}
