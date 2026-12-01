import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import axe from "axe-core";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const pages = {
  home: "/", lesson: "/lesson", review: "/review", lookup: "/lookup",
  progress: "/progress", settings: "/cai-dat", account: "/tai-khoan", offline: "/offline", privacy: "/rieng-tu", sources: "/nguon",
};
const catalog = JSON.parse(readFileSync(new URL("../../content/zh/phase1/catalog.json", import.meta.url), "utf8"));
const screenshots = fileURLToPath(new URL("../../docs/evidence/final/visual/", import.meta.url));

test("security settings and private routes enforce the local boundary", async ({ page }) => {
  const response = await page.goto("/cai-dat", { waitUntil: "networkidle" });
  const headers = response.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  for (const directive of ["script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self'", "frame-ancestors 'none'"]) {
    expect(headers["content-security-policy"]).toContain(directive);
  }
  const analytics = page.getByRole("checkbox", { name: "Ghi thống kê học ẩn danh trên thiết bị này" });
  await expect(analytics).not.toBeChecked();
  await analytics.check();
  await page.reload({ waitUntil: "networkidle" });
  await expect(analytics).toBeChecked();
  await analytics.uncheck();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("jiayou-analytics-opt-in"))).toBe("0");
  await page.getByRole("link", { name: "Quyền riêng tư", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Quyền riêng tư", exact: true })).toBeVisible();
  expect((await page.request.get("/api/account/export")).status()).toBe(401);
});

test("axe motion and 360px guest experience", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const demo = page.locator(".first-look");
  const action = page.getByRole("link", { name: "Học thử 1 phút", exact: true });
  for (const element of [page.getByRole("heading", { name: "Học tiếng Trung từ chữ đầu tiên." }), demo, action]) {
    await expect(element).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator("main .primary-cta")).toHaveCount(1);
  expect(await demo.locator(".mascot-arm").evaluate((part) => getComputedStyle(part).animationName)).toBe("none");
  await demo.getByRole("button", { name: "xin chào", exact: false }).click();
  await expect(demo.locator(".demo-feedback")).toContainText("Đúng rồi");
  expect(await page.evaluate(() => localStorage.getItem("jiayou-sound"))).toBeNull();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/cai-dat");
  await page.locator("main summary").click();
  await page.locator("main").getByLabel("Giảm chuyển động").check();
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "true");
  expect(await demo.locator(".hanzi-block").evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
});

for (const theme of ["light", "dark"]) {
  test(`axe ${theme} on all active learner routes`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript((mode) => localStorage.setItem("jiayou-theme", mode), theme);
    await page.setViewportSize({ width: 640, height: 600 });
    for (const [label, path] of Object.entries(pages)) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      if (label === "lesson") await expect(page.getByRole("button", { name: "Bắt đầu", exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(640);
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Đến nội dung", exact: true })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
      await page.addScriptTag({ content: axe.source });
      const violations = await page.evaluate(async () =>
        (await globalThis.axe.run()).violations.filter(({ impact }) => ["serious", "moderate", "critical"].includes(impact))
          .map(({ id, nodes }) => ({ id, selectors: nodes.map(({ target }) => target) })));
      expect(violations, `${theme} ${path}`).toEqual([]);
    }
  });

  for (const width of [360, 768, 1280]) {
    test(`visual ${theme} ${width} with a saved lesson and due cards`, async ({ page }) => {
      test.setTimeout(90_000);
      await mkdir(screenshots, { recursive: true });
      await page.setViewportSize({ width, height: width === 360 ? 800 : 900 });
      await page.addInitScript((mode) => localStorage.setItem("jiayou-theme", mode), theme);
      await page.goto("/lesson");
      await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
      for (const [index, item] of catalog.lessons[0].questions.entries()) {
        await expect(page.getByRole("heading", { name: item.prompt, exact: true })).toBeVisible();
        if (index === 0) await page.screenshot({ path: `${screenshots}/question-${width}-${theme}.png`, animations: "disabled" });
        await page.getByRole("button", { name: item.choices.find(({ id }) => id === item.answerId).text, exact: true }).click();
        if (index === 0) {
          await expect(page.locator(".feedback-sheet")).toBeVisible();
          await page.screenshot({ path: `${screenshots}/feedback-${width}-${theme}.png`, animations: "disabled" });
        }
        await page.getByRole("button", { name: "Tiếp", exact: true }).click();
      }
      await expect(page.getByText("Đã hoàn thành bài.", { exact: true })).toBeVisible();
      await page.screenshot({ path: `${screenshots}/celebration-${width}-${theme}.png`, animations: "disabled" });
      for (const [label, path] of Object.entries(pages)) {
        await page.goto(label === "lesson" ? "/lesson?map=1" : path, { waitUntil: "networkidle" });
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        if (label === "review") await expect(page.getByRole("button", { name: "Xem nghĩa", exact: true })).toBeVisible();
        if (label === "progress") await expect(page.locator("dd").first()).toHaveText("1");
        await page.screenshot({ path: `${screenshots}/${label}-${width}-${theme}.png`, animations: "disabled" });
      }
    });
  }
}
