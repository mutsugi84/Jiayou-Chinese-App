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
