import { fileURLToPath } from "node:url";
import { mkdir, readFile } from "node:fs/promises";
import axe from "axe-core";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
});

test("guest imports, reviews and exports a card with AI off", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/bo-the");
  await page.getByLabel("Nhập CSV hoặc TSV").setInputFiles({
    name: "my.csv", mimeType: "text/csv", buffer: Buffer.from("hanzi,pinyin,meaning\n你,nǐ,bạn\n")
  });
  await expect(page.getByText("1 thẻ có thể nhập", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Xác nhận nhập" }).click();
  await expect(page.getByText("Đã lưu thẻ.", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất CSV" }).click();
  expect(await readFile(await (await download).path(), "utf8")).toContain("nǐ");
  await page.getByRole("link", { name: "Ôn nhanh 5 thẻ" }).click();
  await page.getByRole("button", { name: "Xem đáp án" }).click();
  await page.getByRole("button", { name: "Nhớ", exact: false }).first().click();
  await expect(page.getByRole("button", { name: "Hoàn tác" }).first()).toBeVisible();
});

test("reader opens a real contextual gloss and worksheet renders ten boxes per row", async ({ page }) => {
  await page.goto("/doc");
  await page.locator("main ul a").first().click();
  await page.locator('main p[lang="zh-Hans"] button').first().click();
  await expect(page.getByRole("link", { name: "Mở thẻ từ" })).toBeVisible();
  await page.goto("/thu-vien?chu=人我");
  await expect(page.locator(".worksheet-cell")).toHaveCount(20);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải PDF" }).click();
  expect((await readFile(await (await download).path())).subarray(0, 8).toString()).toBe("%PDF-1.4");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "In hoặc lưu PDF" })).toBeHidden();
  await expect(page.locator(".worksheet-cell").first()).toHaveText("人");
});

test("stroke practice accepts a left-to-right horizontal stroke on the local license-gated route", async ({ page }) => {
  await page.goto("/viet/一");
  const pad = page.getByRole("img", { name: "Ô vẽ chữ 一" });
  await expect(pad).toBeVisible();
  const box = await pad.boundingBox();
  if (!box) throw new Error("Drawing pad is missing");
  const point = (x, y) => [box.x + x / 1024 * box.width, box.y + (900 - y) / 1024 * box.height];
  async function draw(from, to) {
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(...to, { steps: 14 });
    await page.mouse.up();
  }
  await draw(point(910, 402), point(120, 394));
  await expect(page.getByRole("status")).toContainText("Thử lại nét 1");
  await draw(point(120, 394), point(910, 402));
  await expect(page.getByRole("status")).toContainText("Đã vẽ đủ nét");
});

test("worksheet downloads numbered strokes and a separate answer page", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/thu-vien?chu=%E4%BA%BA");
  const types = page.getByLabel("Loại phiếu");
  await types.selectOption("strokes");
  const data = page.waitForResponse((response) => response.url().includes("/api/strokes?char="));
  const strokeSheet = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải PDF" }).click();
  expect((await (await data).json()).medians.length).toBeGreaterThan(0);
  expect((await readFile(await (await strokeSheet).path(), "latin1"))).toContain("/Count 1");
  await types.selectOption("quiz");
  const quiz = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải PDF" }).click();
  expect((await readFile(await (await quiz).path(), "latin1"))).toContain("/Count 2");
});
test("P2 mobile routes render with no serious axe violations", async ({ page }) => {
  test.setTimeout(180_000);
  const routes = ["/kham-pha", "/bo-the", "/on-tap", "/doc", "/viet", "/viet/一", "/thu-vien", "/go-pinyin", "/tra-tu", "/bo-thu", "/ngu-phap", "/phat-am"];
  const output = new URL("../../docs/evidence/p2/visual/", import.meta.url);
  await mkdir(output, { recursive: true });
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((value) => localStorage.setItem("jiayou-theme", value), theme);
    for (const path of routes) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("main h1")).toBeVisible();
      await page.addScriptTag({ content: axe.source });
      const violations = await page.evaluate(async () => (await globalThis.axe.run()).violations
        .filter(({ impact }) => ["critical","serious","moderate"].includes(impact)).map(({ id }) => id));
      expect(violations, path + " " + theme).toEqual([]);
      await page.screenshot({ path: fileURLToPath(new URL(encodeURIComponent(path.slice(1).replace("/", "-")) + "-" + theme + ".png", output)), animations: "disabled" });
    }
  }
});
