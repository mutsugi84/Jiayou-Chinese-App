"use strict";

const flows = {
  lesson: [
    ["Hôm nay", "<p>Bài Gọi món giúp bạn yêu cầu đúng món và số lượng.</p>", "Bắt đầu bài học"],
    ["Bài Gọi món", "<p class='phrase' lang='zh-Hans'>请给我一碗面。</p><label>Câu nào để gọi hai cốc trà?<select><option lang='zh-Hans'>请给我两杯茶。</option><option lang='zh-Hans'>请给我一杯茶。</option></select></label>", "Xem phản hồi"],
    ["Phản hồi", "<p>Hai cốc trà là <span lang='zh-Hans'>两杯茶</span>. Thử đổi món hoặc số lượng, rồi nói lại.</p>", "Học lại"],
  ],
  lookup: [
    ["Tra từ trong bài", "<p class='phrase' lang='zh-Hans'>请给我一碗面。</p><p>Chọn cụm cần xem ngay tại câu mẫu.</p>", "Tra 一碗面"],
    ["Một bát mì", "<p><span lang='zh-Hans'>一碗面</span> · <span lang='zh-Latn-pinyin'>yì wǎn miàn</span></p><p><span lang='zh-Hans'>碗</span> dùng để đếm theo bát.</p>", "Lưu để ôn"],
    ["Đã lưu cụm từ", "<p>Cụm từ được lưu theo ngữ cảnh câu gọi món.</p>", "Về câu mẫu"],
  ],
  exam: [
    ["Chọn đề", "<p>Đây là mô phỏng chọn phiên bản đề, chưa có đề chính thức trong prototype.</p><label>Chuẩn thi<select><option>HSK mới</option><option>HSK 2.0</option></select></label>", "Kiểm loa và micro"],
    ["Kiểm thiết bị", "<p>Prototype mô phỏng bước kiểm loa và micro. Hãy kiểm tra trung tâm thi để biết đề áp dụng.</p>", "Thiết bị đã sẵn sàng (mô phỏng)"],
    ["Bắt đầu bài mô phỏng", "<p>Thời gian và cấu trúc đề sẽ hiển thị sau khi xác minh blueprint.</p>", "Về chọn đề"],
  ],
  rewrite: [
    ["Bản đầu", "<p>Viết lại câu gọi món rõ số lượng hơn.</p><label>Bản sửa<textarea rows='3' lang='zh-Hans'>请给我两杯茶。</textarea></label>", "Xem trước chia sẻ"],
    ["Ai xem được?", "<p>Mặc định chỉ bạn xem. Trong bản thử, chia sẻ chỉ là mô phỏng.</p><label>Phạm vi<select><option>Chỉ mình tôi</option><option>Nhóm luyện của tôi</option></select></label>", "Xác nhận bản sửa"],
    ["Bản sửa đã ghi nhận", "<p>Xem lại bản đầu nếu muốn đổi nội dung hoặc quyền chia sẻ.</p>", "Quay lại bản đầu"],
  ],
};
const panel = document.getElementById("flow");
const nav = [...document.querySelectorAll("[data-flow]")];
let current = "lesson";
let step = 0;
let draft = "请给我两杯茶。";
let answer = 0;
let exam = 0;
let visibility = 0;

function render(focus) {
  const [title, body, action] = flows[current][step];
  panel.innerHTML = '<h2 id="step-title" tabindex="-1"></h2>' + body + '<p><button class="primary" type="button"></button></p>';
  const heading = panel.querySelector("h2");
  const button = panel.querySelector("button");
  heading.textContent = title;
  button.textContent = action;
  for (const item of nav) item.setAttribute("aria-current", String(item.dataset.flow === current));
  if (current === "rewrite" && step === 0) panel.querySelector("textarea").value = draft;
  if (current === "lesson" && step === 2 && answer) panel.querySelector("p").textContent = "Câu đó gọi một cốc. Hãy tìm 两杯 để gọi hai cốc.";
  if (current === "exam" && step > 0) {
    const label = document.createElement("p");
    label.textContent = exam ? "Phiên bản đã chọn: HSK 2.0" : "Phiên bản đã chọn: HSK mới";
    panel.insertBefore(label, button.parentElement);
  }
  if (current === "rewrite" && step === 2) {
    const preview = document.createElement("p");
    preview.textContent = (visibility ? "Nhóm luyện của tôi (mô phỏng)" : "Chỉ mình tôi") + " · " + draft;
    panel.insertBefore(preview, button.parentElement);
  }
  button.addEventListener("click", () => {
    if (current === "lesson" && step === 1) answer = panel.querySelector("select").selectedIndex;
    if (current === "exam" && step === 0) exam = panel.querySelector("select").selectedIndex;
    if (current === "rewrite" && step === 0) draft = panel.querySelector("textarea").value;
    if (current === "rewrite" && step === 1) visibility = panel.querySelector("select").selectedIndex;
    step = step === 2 && current === "lesson" ? 1 : (step + 1) % flows[current].length;
    render(true);
  });
  if (focus) heading.focus();
}

for (const item of nav) item.addEventListener("click", () => {
  current = item.dataset.flow;
  step = 0;
  render(true);
});
for (const key of ["palette", "theme"]) document.getElementById(key).addEventListener("change", (event) => {
  document.documentElement.dataset[key] = event.target.value;
});
render(false);
