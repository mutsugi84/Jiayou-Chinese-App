const { existsSync } = require("node:fs");
const path = require("node:path");

const edgeCandidates = [
  process.env.CHROME_PATH,
  process.env.JIAYOU_CHROME_PATH,
  process.env["ProgramFiles(x86)"] &&
    path.join(process.env["ProgramFiles(x86)"], "Microsoft", "Edge", "Application", "msedge.exe"),
  process.env.ProgramFiles &&
    path.join(process.env.ProgramFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
].filter(Boolean);
const chromePath = edgeCandidates.find((candidate) => existsSync(candidate));
const origin = "http://127.0.0.1:" + (process.env.JIAYOU_LIGHTHOUSE_PORT || "3100");
if (process.platform === "win32" && !chromePath) {
  throw new Error("Set CHROME_PATH to an installed Chrome-compatible browser.");
}

const collect = {
  url: [
    "/",
    "/lesson",
    "/review",
    "/lookup",
    "/progress",
    "/tai-khoan",
    "/offline",
  ].map((route) => origin + route),
  numberOfRuns: 3,
  settings: { chromeFlags: "--headless=new --no-first-run --disable-gpu" },
};
if (chromePath) collect.chromePath = chromePath;

module.exports = {
  ci: {
    collect,
    assert: {
      assertions: {
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "resource-summary:script:size": ["error", { maxNumericValue: 170000 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci/reports",
    },
  },
};
