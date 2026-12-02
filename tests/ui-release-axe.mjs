import { chromium } from "@playwright/test";
import axe from "axe-core";

const origin = "http://127.0.0.1:3108";
const routes = ["/", "/lesson", "/tai-khoan"];
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
});

let failures = 0;
for (const width of [360, 1280]) {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.addInitScript((value) => localStorage.setItem("jiayou-theme", value), theme);
    for (const route of routes) {
      await page.goto(origin + route, { waitUntil: "networkidle" });
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      await page.addScriptTag({ content: axe.source });
      const violations = await page.evaluate(async () => (
        await globalThis.axe.run()
      ).violations.filter((item) => ["serious", "moderate", "critical"].includes(item.impact))
        .map((item) => ({ id: item.id, impact: item.impact, targets: item.nodes.map((node) => node.target) })));
      console.log(`${width}-${theme}-${route} violations=${violations.length}`);
      if (violations.length) {
        failures += violations.length;
        console.log(JSON.stringify(violations));
      }
    }
    await page.close();
  }
}
await browser.close();
if (failures) process.exitCode = 1;
