import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const origin = process.env.JIAYOU_TEST_ORIGIN ?? "http://127.0.0.1:3000";
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
const profile = resolve(".jiayou-preview", "p1-026-edge-" + Date.now());
const output = resolve("docs", "evidence", "p1-026");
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
    await mkdir(output, { recursive: true });

    const routes = [
      ["/", "home"],
      ["/lesson", "lesson"],
      ["/review", "review"],
      ["/lookup", "lookup"],
      ["/progress", "progress"],
      ["/tai-khoan", "account"],
      ["/offline", "offline"],
    ];
    let captures = 0;
    let originReady = false;

    for (const width of [360, 768, 1280]) {
      await call("Emulation.setDeviceMetricsOverride", {
        width, height: 900, deviceScaleFactor: 1, mobile: false,
        screenWidth: width, screenHeight: 900,
      });
      if (!originReady) {
        await call("Page.navigate", { url: origin + "/" });
        await until(() => evaluate("document.readyState === 'complete'"), "initial page");
        originReady = true;
      }
      for (const theme of ["light", "dark"]) {
        await evaluate(`localStorage.setItem('jiayou-theme', ${JSON.stringify(theme)});
          localStorage.setItem('jiayou-text-scale', '100')`);
        await call("Page.navigate", { url: origin + "/" });
        await until(
          () => evaluate(`document.readyState === 'complete' && document.documentElement.dataset.theme === ${JSON.stringify(theme)}`),
          `home ${theme} at ${width}px`,
        );
        for (const [route, name] of routes) {
          if (route !== "/") {
            await call("Page.navigate", { url: new URL(route, origin).href });
          }
          await until(
            () => evaluate(`document.readyState === 'complete' && document.documentElement.dataset.theme === ${JSON.stringify(theme)}`),
            `${route} ${theme} at ${width}px`,
          );
          await evaluate("document.fonts.ready");
          await evaluate(`(() => {
            const style = document.createElement('style');
            style.textContent = 'html { scrollbar-width: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none !important; width: 0 !important; }';
            document.head.append(style);
            return new Promise((resolveFrame) => requestAnimationFrame(resolveFrame));
          })()`);
          const metrics = await evaluate(`({ width: window.innerWidth,
            contentWidth: document.documentElement.clientWidth,
            height: document.documentElement.scrollHeight, title: document.title })`);
          assert.equal(metrics.width, width, `${route} must use the requested viewport width.`);
          assert.equal(metrics.contentWidth, width, `${route} must capture the full viewport width.`);
          const screenshot = await call("Page.captureScreenshot", {
            format: "png", fromSurface: true, captureBeyondViewport: true,
          });
          const image = Buffer.from(screenshot.data, "base64");
          assert.equal(image.readUInt32BE(16), width, `${route} image must match the requested width.`);
          const path = resolve(output, `${name}-${width}-${theme}.png`);
          await writeFile(path, image);
          captures++;
          console.log(`${path}: ${width}x${metrics.height} ${theme} (content ${metrics.contentWidth}px)`);
        }
      }
    }

    assert.equal(captures, 42);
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
