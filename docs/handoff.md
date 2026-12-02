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

## 02/12/2026 · P3-1 LIS khung xương

- **AI đang làm P3-1:** thêm `/nghe` cho hội thoại HSK 1 tự soạn, transcript theo cue, tốc độ 0.75/1/1.25, vòng lặp, câu hỏi và nghe chép bằng chuẩn hóa đáp án.
- **Giọng âm:** chỉ dùng `SpeechSynthesis` của thiết bị và nhãn rõ `Giọng máy · giọng thiết bị`; không khai báo có audio người hoặc giọng người thật.
- **Dữ liệu:** gói 3 hội thoại `auto-checked`, tự soạn, giữ giấy phép D8; không thêm đề hoặc điểm HSK.
- **Logic:** [listening.ts](../packages/core/src/listening.ts) cho chuẩn hóa, chấm đáp án hợp lệ và chọn cue; test 3/3 pass.
- **Kiểm tra:** lint, typecheck, test full và build đều pass; production smoke `/nghe` và `/` trả 200 trên cổng 3101.
- **Còn thiếu:** mic không tham gia P3-1, không có audio tệp; chưa có E2E/axe/ảnh cho route mới, thiết bị thật và giọng thực chưa xác nhận.
- Bằng chứng: [p3-1-listening.log](evidence/p3/p3-1-listening.log), test [listening.test.mjs](../tests/listening.test.mjs).

## 02/12/2026 · P3-2 RES khung xương

- **AI đã làm P3-2:** thêm `/tai-nguyen` bảng nguồn, cấp, nền tảng, điều khoản, ngày kiểm, trạng thái và hoạt động nội bộ.
- **Nhúng:** YouTube chỉ được phép trên host YouTube/YouTube embed và chỉ mở sau click; CSP `frame-src` giới hạn đúng nguồn.
- **Sự thật:** mục chưa xác minh ghi `needs_verification`, không bịa URL, điều khoản, lượt kiểm hoặc nhãn `ok`.
- **Test:** 2 test logic pass; Zod pack 3 mục pass; lint/typecheck/full test/build pass.
- **Smoke:** `/tai-nguyen` trả 200 và header CSP có `frame-src` YouTube; thiết bị/chính sách/link thật chưa kiểm.
- Bằng chứng: [p3-2-resource-hub.log](evidence/p3/p3-2-resource-hub.log).

## P3-7 · Gia sư nguồn

- Thêm `/gia-su` từ nội dung có `sourceId=P1-greet`; một câu kiểm lại và hạ cấp FAQ/kịch bản khi AI bận hoặc tắt.
- Không gửi tên/email/PII vào context; prompt/transport chỉ giữ sourceId, summary và số lượt.
- Test Tutor 3/3 pass.
- Thiết bị thật, STT người thật, provider key, benchmark/latency và audio 2–5 phút vẫn ghi not verified.
