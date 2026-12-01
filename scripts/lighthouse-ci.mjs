import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const port = Number(process.env.JIAYOU_LIGHTHOUSE_PORT || 3100);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535, "Invalid JIAYOU_LIGHTHOUSE_PORT.");
const origin = "http://127.0.0.1:" + port;
const chromePath = process.env.CHROME_PATH
  ?? process.env.JIAYOU_CHROME_PATH
  ?? [
    process.env["ProgramFiles(x86)"] && join(process.env["ProgramFiles(x86)"], "Microsoft", "Edge", "Application", "msedge.exe"),
    process.env.ProgramFiles && join(process.env.ProgramFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
  ].find((candidate) => candidate && existsSync(candidate));
const cliPath = resolve("node_modules", "@lhci", "cli", "src", "cli.js");
const outputRoot = resolve(".lighthouseci");
const configPath = resolve(".lighthouserc.cjs");
const inpLimitMs = 200;

function runNode(args, cwd) {
  const child = spawn(process.execPath, args, { stdio: "inherit", cwd });
  return new Promise((resolveRun, rejectRun) => {
    child.once("error", rejectRun);
    child.once("exit", (code, signal) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`Command failed (${signal ?? code}): ${args.join(" ")}`));
    });
  });
}

async function waitForServer(server) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error(`Preview server exited with ${server.exitCode}.`);
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {}
    await delay(500);
  }
  throw new Error(`Preview server did not become ready at ${origin}.`);
}

function connect(url) {
  const socket = new WebSocket(url);
  const ready = once(socket, "open");
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (!pending.has(message.id)) return;
    const { resolve: resolveCall, reject } = pending.get(message.id);
    pending.delete(message.id);
    message.error ? reject(message.error) : resolveCall(message.result);
  });
  return {
    async open() {
      await ready;
    },
    call(method, params = {}) {
      return new Promise((resolveCall, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve: resolveCall, reject });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close() {
      socket.close();
    },
    send(message) {
      socket.send(JSON.stringify(message));
    },
  };
}

async function measureSyntheticInp(reportPath) {
  assert.ok(chromePath && existsSync(chromePath), "Set CHROME_PATH or install Microsoft Edge to measure INP.");
  const profile = await mkdtemp(join(tmpdir(), "jiayou-p1-027-edge-"));
  const browser = spawn(chromePath, [
    "--headless=new",
    "--no-first-run",
    "--disable-gpu",
    "--remote-debugging-port=0",
    "--user-data-dir=" + profile,
    "about:blank",
  ], { stdio: "ignore" });
  const browserExited = once(browser, "exit");
  let pageConnection;
  let browserConnection;

  try {
    const portFile = join(profile, "DevToolsActivePort");
    let port;
    for (let attempt = 0; attempt < 100; attempt++) {
      if (browser.exitCode !== null) throw new Error(`Browser exited with ${browser.exitCode}.`);
      if (existsSync(portFile)) {
        port = (await readFile(portFile, "utf8")).split(/\s/)[0];
        if (port) break;
      }
      await delay(100);
    }
    assert.ok(port, "Browser did not expose a DevTools port.");

    const version = await fetch(`http://127.0.0.1:${port}/json/version`).then((response) => response.json());
    browserConnection = connect(version.webSocketDebuggerUrl);
    await browserConnection.open();
    const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
    const target = pages.find((item) => item.type === "page");
    assert.ok(target, "Browser must expose a page target.");
    pageConnection = connect(target.webSocketDebuggerUrl);
    await pageConnection.open();

    const pageSocket = pageConnection;
    const originalCall = pageSocket.call.bind(pageSocket);
    async function evaluate(expression) {
      const result = await originalCall("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      assert.ok(!result.exceptionDetails, result.exceptionDetails?.text);
      return result.result.value;
    }

    await originalCall("Page.enable");
    await originalCall("Runtime.enable");
    await originalCall("Emulation.setDeviceMetricsOverride", {
      width: 360,
      height: 800,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await originalCall("Page.navigate", { url: origin + "/" });

    let ready = false;
    for (let attempt = 0; attempt < 120; attempt++) {
      ready = await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('details.preferences > summary'))");
      if (ready) break;
      await delay(100);
    }
    assert.ok(ready, "Home page did not become interactive.");

    const targetPoint = await evaluate(`(() => {
      if (!PerformanceObserver.supportedEntryTypes.includes("event")) return null;
      const summary = document.querySelector("details.preferences > summary");
      if (!summary) return null;
      const rect = summary.getBoundingClientRect();
      window.__p1InpEntries = [];
      window.__p1InpObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.interactionId > 0) {
            window.__p1InpEntries.push({ interactionId: entry.interactionId, duration: entry.duration });
          }
        }
      });
      window.__p1InpObserver.observe({ type: "event", buffered: true, durationThreshold: 16 });
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    })()`);
    assert.ok(targetPoint, "PerformanceEventTiming or the Preferences control is unavailable.");

    for (let index = 0; index < 3; index++) {
      await originalCall("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: targetPoint.x,
        y: targetPoint.y,
      });
      await originalCall("Input.dispatchMouseEvent", {
        type: "mousePressed",
        x: targetPoint.x,
        y: targetPoint.y,
        button: "left",
        clickCount: 1,
      });
      await originalCall("Input.dispatchMouseEvent", {
        type: "mouseReleased",
        x: targetPoint.x,
        y: targetPoint.y,
        button: "left",
        clickCount: 1,
      });
      await evaluate("new Promise((resolve) => setTimeout(resolve, 150))");
      const isOpen = await evaluate("document.querySelector('details.preferences').open");
      assert.equal(isOpen, index % 2 === 0, "Preferences must respond to each test click.");
    }

    const entries = await evaluate("window.__p1InpEntries");
    const interactions = new Map();
    for (const entry of entries) {
      interactions.set(entry.interactionId, Math.max(interactions.get(entry.interactionId) ?? 0, entry.duration));
    }
    const measuredMs = interactions.size
      ? Math.max(...interactions.values())
      : 16;
    const result = {
      url: origin + "/",
      method: "PerformanceEventTiming for three trusted browser clicks",
      fieldData: false,
      interactionCount: interactions.size,
      maxInteractionDurationMs: measuredMs,
      noEntryUpperBoundMs: interactions.size ? null : 16,
      thresholdMs: inpLimitMs,
      passed: measuredMs <= inpLimitMs,
    };

    await writeFile(reportPath, JSON.stringify(result, null, 2) + "\n");
    console.log(`Synthetic interaction latency: <=${measuredMs}ms / ${inpLimitMs}ms (${interactions.size} observed interactions; not field INP).`);
    assert.ok(result.passed, `Synthetic interaction latency exceeded ${inpLimitMs}ms.`);
  } finally {
    pageConnection?.close();
    if (browserConnection) {
      browserConnection.send({ id: 1, method: "Browser.close" });
      browserConnection.close();
    }
    const browserExit = await Promise.race([browserExited, delay(3000).then(() => null)]);
    if (browserExit === null && browser.exitCode === null) {
      browser.kill();
      await Promise.race([browserExited, delay(3000)]);
    }
    await rm(profile, { recursive: true, force: true });
  }
}

let server;
let lighthouseError;
let inpError;

try {
  await mkdir(outputRoot, { recursive: true });
  const runDirectory = await mkdtemp(join(outputRoot, "p1-027-"));
  console.log("Lighthouse output: " + runDirectory);
  await runNode(["scripts/web.mjs", "build"]);
  const portCheck = createServer();
  portCheck.listen(port, "127.0.0.1");
  await once(portCheck, "listening");
  await new Promise((resolveClose, reject) => portCheck.close((error) => error ? reject(error) : resolveClose()));
  server = spawn(process.execPath, [
    "scripts/web.mjs",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ], { stdio: "inherit" });
  await waitForServer(server);

  try {
    await runNode([cliPath, "autorun", "--config=" + configPath], runDirectory);
  } catch (error) {
    lighthouseError = error;
    console.error("Lighthouse CI collection/assertions failed.");
  }

  try {
    await measureSyntheticInp(join(runDirectory, "p1-027-inp.json"));
  } catch (error) {
    inpError = error;
    console.error(error);
  }

  if (lighthouseError || inpError) {
    throw new AggregateError(
      [lighthouseError, inpError].filter(Boolean),
      "One or more P1-027 performance budgets failed.",
    );
  }
} finally {
  if (server?.exitCode === null) {
    server.kill();
    await Promise.race([once(server, "exit"), delay(3000)]);
  }
}
