# Handoff

Lịch sử các task P1-003…P1-030 nằm trong Git (`git log -- docs/handoff.md`). File này chỉ giữ trạng thái hiện tại.

## 01/12/2026 · hoàn tất P0, P1, P1.5 (code)

- Master Prompt gốc là bản **Final 2.0**; bản trong `docs/` đồng bộ (SHA-256 trùng). `AGENTS.md` trỏ đúng bản.
- `tools/check-contrast.ts` không còn đọc bảng màu trong Master Prompt; chỉ đọc token ở `packages/ui/tokens/phase1.css`.
- **B-01 (P1.5):** Hôm nay có ô tra từ (`/lookup?q=`), nút "Ôn nhanh", lưới cấp thật (Pinyin, HSK 1) với trạng thái hoạt động "Có · Thử nghiệm"/"Chưa có", trang công khai `/nguon` (Nguồn & bản quyền học liệu). Thêm e2e `09`.
- Dọn: bỏ tài liệu SDLC cũ (`01-planning`, `02-requirements`, `03-design`), ảnh P1-026 cũ, log per-task cũ, G4-TODO, ledger cũ.
- Nghiên cứu đối thủ: [competitors](research/competitors.md). WaterCrawl đã chạy (cần đổi image MinIO sang `bitnamilegacy/minio:2024.11.7`).

- **Staging (A-01):** Supabase `jiayou-chinese` (3 migration, RLS 8/8) và Vercel `jiayou-chinese` đã tạo; chi tiết, lưu ý và việc lặp lại ở [staging](staging.md). Code đã push lên `mutsugi84/Jiayou-Chinese-App` (`main`, `dev`).

## Việc kế tiếp

1. Chủ dự án: dùng 7 ngày + ghi [dogfood-log](dogfood-log.md); quyết SMTP thật và có mở công khai staging không (OQ-04).
2. P2-VOC: thẻ từ đầy đủ (ví dụ, collocation, ảnh, 7 loại thẻ, "chỗ vướng" → thẻ, CSV Anki) — Master Prompt §6.1.
3. P2-HAN: nét, phiếu luyện viết PDF, luyện gõ — §6.4.
4. D-01 registry HSK `verified`; A-01 staging; C-01 planner.

## Chưa xác nhận

CI từ xa, thiết bị thật, âm thanh thật, review người thật, staging.

## P2 · 02/12/2026 · feat/p2

Tích hợp Bộ thẻ, Ôn từ vựng, bài đọc chạm tra, Ngữ pháp, Bộ thủ, Phát âm, luyện viết và gõ, phiếu PDF, điều hướng Khám phá và lịch học 90 ngày. Hạ tầng ôn và dữ liệu từ Claude được giữ lại. Migration thẻ cá nhân đã áp local và qua SQL RLS hai tài khoản. Xem [bằng chứng P2](evidence/p2/README.md).

Gói từ chức năng số 6 nằm trong [thư mục nháp](../content/zh/phase2/drafts/) để sửa lỗi xác thực. Duyệt dữ liệu nét theo [ADR-005](adr/ADR-005-stroke-data.md) trước phát hành. Chưa có bản ghi giọng người hoặc triển khai P2 trên staging.

## 02/12/2026 · P7 · HSK7–9 và ADM

- P7 chạy trong worktree riêng `feat/p7` từ P6.
- Outcome HSK7/8/9 là bản xem trước; form chung có 5 phần: nghe, đọc, viết, dịch, nói.
- Core ADM khóa publish khi validator, rights hoặc review chưa đạt; có rollback/audit trong memory.
- Không hiển thị điểm HSK dự đoán hoặc tự gán review cao cấp.
- Còn block: review người thật, thiết bị, staging regression, RLS thật và official HSK7–9 facts.

## 02/12/2026 · P6 · HSK4–6, track, viết/dịch, văn hóa, cộng đồng khung

- P6 chạy trong worktree riêng `feat/p6` từ P5.
- HSK4/5/6 mỗi cấp có chặng từ vựng, ngữ pháp chủ đề, đọc/nghe bản xem trước; track IT, logistics, xuất nhập khẩu, y tế.
- Viết tin nhắn/email/đoạn lập luận có checklist tự chấm; dịch có rubric nghĩa/giọng/thuật ngữ/bỏ sót.
- Văn hóa có nhiều phương án lịch sự và điều kiện dùng; cộng đồng mặc định private, không ghép trẻ–người lớn, flag community tắt.
- Validation: lint/typecheck/test/build pass; route P6 smoke 200.
- Chưa có review người thật, moderation thật, HSK4–6 registry đã verified hoặc staging RLS.

## 02/12/2026 · P5 · khung HSK2/3, Nhí và EN

- P5 dùng nhánh riêng `feat/p5` từ P4 Preview.
- HSK2/3 có gói `auto-checked` Bản xem trước, route `/hsk23`, từ vựng/đọc/nghe/ngữ pháp tối thiểu và Planner bốn kỹ năng.
- Planner hỗ trợ 10/30/180/720 phút, timezone, ngày thi/ngày nghỉ và `policyVersion`.
- Chế độ Nhí có route khung `/che-do-nhi`, consent UI tối thiểu, không thu dữ liệu trẻ; `kids_mode` và `community` mặc định tắt trong migration.
- EN JSON được thêm và selector Ngôn ngữ ở Preferences; chưa tuyên bố toàn bộ app đã dịch 100%.
- Build/lint/typecheck/test và smoke `/hsk23`, `/che-do-nhi`, `/cai-dat`, `/kham-pha` pass.
- Chưa duyệt dữ liệu chuẩn HSK/giáo viên, chưa có tư vấn pháp lý R-04, người/thiet bị thật hoặc staging.

## 02/12/2026 · P4 · khung thi và ra mắt

- P4 đã chuyển sang nhánh riêng `feat/p4` từ commit P2 `32f508f`; P2 được xem DONE theo yêu cầu chủ dự án.
- Lớp EXAM: form HSK1 mô phỏng bất biến, state machine, lưu câu idempotent, hết giờ, nộp lặp và báo cáo tự chấm. Không hiển thị điểm HSK dự đoán.
- Trung tâm thi có 4 chế độ trong catalog và một form tự soạn chạy trọn. Âm thanh/mic chưa có dữ liệu người thật.
- Vận hành: runbook, ngưỡng quota 70/90%, A/B deterministic và luồng xuất/xóa dữ liệu staging.
- Giả lập người dùng/thiết bị: 5–10 hồ sơ mô phỏng và Playwright; không ghi bằng chứng người thật/thiết bị thật.
- Còn chờ: 5–10 người thật, thiết bị thật, staging RLS/A/B, Lighthouse bản Preview và diễn tập runbook thật.
