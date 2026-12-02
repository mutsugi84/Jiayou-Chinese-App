import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const catalog = JSON.parse(readFileSync(new URL("../../content/zh/phase1/catalog.json", import.meta.url), "utf8"));
const first = catalog.lessons[0];
const run = (action) => action();

function budget(id, limit) {
  let count = 0;
  return {
    act(action) { count++; return action(); },
    finish() {
      expect(count, id).toBeLessThanOrEqual(limit);
      console.log("G1_FRICTION " + JSON.stringify({ id, count, limit }));
    },
  };
}

test.beforeEach(async ({ page }) => {
  if (process.env.JIAYOU_AI_DISABLED !== "1") return;
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1" || !["3000", "55321", "55324"].includes(url.port)) {
      await route.abort("failed");
    } else {
      await route.continue();
    }
  });
});

async function startFirstLesson(page, act = run) {
  await page.goto("/", { waitUntil: "networkidle" });
  await act(() => page.locator('main a[href="/lesson"]').click());
  await expect(page).toHaveURL(/\/lesson$/);
  await expect(page.getByText("Thử nghiệm", { exact: true }).first()).toBeVisible();
  await act(() => page.getByRole("button", { name: "Bắt đầu", exact: true }).click());
}

async function answer(page, question, act = run) {
  const choice = question.choices.find(({ id }) => id === question.answerId);
  await expect(page.getByRole("heading", { name: question.prompt, exact: true })).toBeVisible();
  await act(() => page.getByRole("button", { name: choice.text, exact: true }).click());
  await expect(page.locator("main").getByRole("status")).toContainText("Đúng rồi!");
  await act(() => page.getByRole("button", { name: "Tiếp", exact: true }).click());
}

async function finishFirstLesson(page) {
  await startFirstLesson(page);
  for (const item of first.questions) await answer(page, item);
  await expect(page.getByText("Đã hoàn thành bài.", { exact: true })).toBeVisible();
}

test("01 guest answers a curriculum question in at most three actions", async ({ page }) => {
  const started = Date.now();
  const friction = budget("first-question", 3);
  await startFirstLesson(page, friction.act);
  await friction.act(() => page.getByRole("button", { name: "人", exact: true }).click());
  await expect(page.locator("main").getByRole("status")).toContainText("Đúng rồi!");
  expect(Date.now() - started).toBeLessThan(90_000);
  friction.finish();
});

async function signIn(page, request) {
  const email = `jiayou-g1-${crypto.randomUUID()}@example.test`;
  const friction = budget("sign-in", 3);
  await page.goto("/tai-khoan");
  await friction.act(() => page.getByLabel("Email", { exact: true }).fill(email));
  await friction.act(() => page.getByRole("button", { name: "Gửi liên kết đăng nhập", exact: true }).click());
  const mailBase = "http://127.0.0.1:55324/api/v1";
  let messageId;
  await expect.poll(async () => {
    const response = await request.get(mailBase + "/messages");
    if (!response.ok()) return false;
    const mailbox = await response.json();
    messageId = mailbox.messages.find((message) => message.To.some(({ Address }) => Address === email))?.ID;
    return Boolean(messageId);
  }, { timeout: 30000 }).toBe(true);
  const mail = await (await request.get(mailBase + "/message/" + encodeURIComponent(messageId))).json();
  const url = (mail.HTML || mail.Text).match(/http:\/\/127\.0\.0\.1:(?:3000|55321)\/[^"\s<>\\]+/)?.[0]
    ?.replaceAll("&amp;", "&");
  if (!url) throw new Error("No loopback magic link in the Jiayou local mailbox");
  await friction.act(() => page.goto(url));
  await expect(page.getByLabel("Tớ nên gọi cậu là gì nhỉ?", { exact: true })).toBeVisible();
  friction.finish();
  return email;
}

test("02 completes real local magic link onboarding and reads the exact personal greeting", async ({ page, request }) => {
  test.setTimeout(60_000);
  await startFirstLesson(page);
  await answer(page, first.questions[0]);
  await signIn(page, request);
  await expect(page.getByRole("link", { name: "Bỏ qua", exact: true })).toBeVisible();
  const screens = budget("onboarding-screens", 5);
  await screens.act(() => expect(page.locator("#profile")).toBeVisible());
  await page.getByLabel("Tớ nên gọi cậu là gì nhỉ?", { exact: true }).fill("Mutsugi");
  await page.getByRole("button", { name: "Lưu tên gọi", exact: true }).click();
  await expect(page.locator("#home-title")).toHaveText(
    "Chào Mutsugi! Tớ chúc cậu thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!",
  );
  screens.finish();
  await page.goto("/lesson");
  await expect(page.getByRole("heading", { name: first.questions[1].prompt, exact: true })).toBeVisible();
  await expect.poll(async () => {
    const response = await page.request.get("/api/study?phase1=1");
    if (!response.ok()) return false;
    const { events } = await response.json();
    return events?.some(({ choiceId }) => choiceId === first.questions[0].id + ":" + first.questions[0].answerId) ?? false;
  }).toBe(true);
  await page.goto("/cai-dat", { waitUntil: "networkidle" });
  const settings = budget("change-goal", 3);
  await settings.act(() => page.getByRole("link", { name: "Cậu học để làm gì?", exact: true }).click());
  await settings.act(() => page.getByLabel("Cậu học để làm gì?", { exact: true }).selectOption("work"));
  await settings.act(() => page.getByRole("button", { name: "Lưu tên gọi", exact: true }).click());
  await expect(page.locator("#home-title")).toContainText("Mutsugi");
  await page.goto("/tai-khoan");
  await expect(page.getByLabel("Cậu học để làm gì?", { exact: true })).toHaveValue("work");
  settings.finish();
});

test("03 guest resumes the saved question and reads measured progress", async ({ page }) => {
  await startFirstLesson(page);
  const response = budget("answer-and-continue", 2);
  await answer(page, first.questions[0], response.act);
  response.finish();
  await page.goto("/");
  await page.locator('main a[href="/lesson"]').click();
  await expect(page.getByRole("heading", { name: first.questions[1].prompt, exact: true })).toBeVisible();
  for (const question of first.questions.slice(1)) await answer(page, question);
  await page.goto("/progress");
  await expect(page.locator("dd").first()).toHaveText("1");
  await page.goto("/lesson");
  const next = budget("new-lesson", 1);
  await next.act(() => page.getByRole("button", { name: "Bắt đầu", exact: true }).click());
  await expect(page.getByRole("heading", { name: catalog.lessons[1].questions[0].prompt, exact: true })).toBeVisible();
  next.finish();
});

test("04 opens review from Home and schedules real catalog words", async ({ page }) => {
  await finishFirstLesson(page);
  await page.goto("/", { waitUntil: "networkidle" });
  const review = budget("open-review", 1);
  await review.act(() => page.locator('.nav-shell a[href="/review"]').click());
  await expect(page.getByRole("button", { name: "Xem nghĩa", exact: true })).toBeVisible();
  review.finish();
  for (const word of ["人", "我"]) {
    await expect(page.getByText(word, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Xem nghĩa", exact: true }).click();
    await page.getByRole("button", { name: "Nhớ được", exact: true }).click();
  }
  await expect(page.getByText("Chưa có thẻ đến hạn. Thẻ xuất hiện sau khi hoàn thành bài.", { exact: true })).toBeVisible();
  await page.goto("/progress");
  await expect(page.locator("dd").last()).toHaveText("2");
});

test("05 opens the dictionary from a Hanzi during the lesson", async ({ page }) => {
  await startFirstLesson(page);
  const dictionary = budget("dictionary", 2);
  await dictionary.act(() => page.locator("summary").filter({ hasText: "人" }).click());
  await expect(page.getByText("rén · người · nhân", { exact: true })).toBeVisible();
  dictionary.finish();
});

test("06 signed-in learner reports a curriculum card in two actions", async ({ page, request }) => {
  await signIn(page, request);
  await page.goto("/lesson");
  const report = budget("report-card", 2);
  await report.act(() => page.locator("summary").filter({ hasText: "Báo lỗi nội dung" }).first().click());
  const receipt = page.waitForResponse((response) => response.url().endsWith("/api/phase1/report"));
  await report.act(() => page.getByRole("button", { name: "Gửi báo lỗi", exact: true }).click());
  expect((await receipt).status()).toBe(201);
  await expect(page.getByText("Đã gửi báo lỗi.", { exact: true })).toBeVisible();
  report.finish();
});
test("07 disconnecting during the current lesson preserves its checkpoint", async ({ page, context }) => {
  await startFirstLesson(page);
  await answer(page, first.questions[0]);
  await context.setOffline(true);
  await expect(page.getByText(/ngoại tuyến|Mất kết nối/i).first()).toBeVisible();
  await answer(page, first.questions[1]);
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByRole("heading", { name: first.questions[2].prompt, exact: true })).toBeVisible();
});

test("08 exports and deletes only the authenticated local fixture account", async ({ page, request }) => {
  const email = await signIn(page, request);
  const downloadEvent = page.waitForEvent("download");
  await page.getByText("Xuất dữ liệu tài khoản", { exact: true }).click();
  const download = await downloadEvent;
  const exported = JSON.parse(readFileSync(await download.path(), "utf8"));
  expect(exported.account.email).toBe(email);
  expect(exported.data).toHaveProperty("progress");
  await page.locator("summary").filter({ hasText: "Xóa tài khoản" }).click();
  await page.getByLabel("Tớ xác nhận xóa vĩnh viễn tài khoản và dữ liệu trên máy chủ.").check();
  await page.getByRole("button", { name: "Xóa tài khoản", exact: true }).click();
  await expect(page.getByText("Đã xóa tài khoản Jiayou.", { exact: true })).toBeVisible();
  expect((await page.request.get("/api/account/export")).status()).toBe(401);
});

test("09 Home offers search, an honest level grid and a public sources page", async ({ page }) => {
  const word = catalog.words[0];
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Lộ trình", exact: true })).toBeVisible();
  await expect(page.getByText("Chưa có", { exact: true }).first()).toBeVisible();
  const search = budget("home-search", 2);
  await search.act(() => page.getByRole("searchbox", { name: "Tra từ" }).fill(word.hanzi));
  await search.act(() => page.getByRole("button", { name: "Tra", exact: true }).click());
  await expect(page).toHaveURL(/\/lookup\?q=/);
  await expect(page.locator("main li").filter({ hasText: word.pinyin }).first()).toBeVisible();
  search.finish();
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Nguồn & bản quyền học liệu" }).click();
  await expect(page).toHaveURL(/\/nguon$/);
  await expect(page.getByRole("heading", { name: "Nguồn & bản quyền học liệu", level: 1 })).toBeVisible();
  await expect(page.getByText("chưa có giáo viên hay người bản xứ duyệt", { exact: false })).toBeVisible();
});
