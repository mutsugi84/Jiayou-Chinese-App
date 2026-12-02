import { chromium } from "@playwright/test";

const origin = "http://127.0.0.1:3108";
const routes = [
  ["home", "/"],
  ["lesson", "/lesson"],
  ["account", "/tai-khoan"],
];

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
});

for (const width of [360, 768, 1280]) {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.addInitScript((value) => localStorage.setItem("jiayou-theme", value), theme);
    for (const [name, route] of routes) {
      await page.goto(origin + route, { waitUntil: "networkidle" });
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
        localStorage.setItem("jiayou-theme", value);
      }, theme);
      await page.screenshot({
        path: `docs/evidence/ui-release/${name}-${width}-${theme}.png`,
        fullPage: false,
        animations: "disabled",
      });
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      console.log(`${name}-${width}-${theme} overflow=${overflow}`);
    }
    await page.close();
  }
}

await browser.close();
