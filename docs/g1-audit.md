# Kiểm toán G1 · Master Prompt v3.0

Ngày 01/12/2026. Nhánh local `feat/p1-g1`, bắt đầu từ `d1d2d10`. Trạng thái tính theo tiêu chí A–L, mỗi hàng tính một lần. **1 PASS, 10 FAIL, 1 BLOCKED-chủ dự án. G1 chưa đạt.**

## Khảo sát và chạy lại

- Cài frozen lockfile qua pnpm 12.23.0, 7 workspace. Corepack mặc định tìm `pnpm.cjs` nhưng gói đã tải cung cấp `bin/pnpm.mjs`, nên dùng trực tiếp entry point.
- Workflow hiện có install, lint, typecheck, test và build. Lệnh `npm.cmd run content-check` báo thiếu script. Playwright chưa được khai báo, kiểm tra offline báo `ENOTCACHED`. Các ca Edge trong hồ sơ có phạm vi riêng.
- Phạm vi coverage đã đo gồm engine, chọn việc tiếp, seeded RNG và FSRS. Bốn tệp đạt 100% dòng. Kết quả này chưa bao gồm pinyin hoặc toàn bộ logic học.
- Suite RLS chạy lại trên 7 bảng `public` của container Jiayou local, exit 0. Fixture rollback.
- [Ca Edge mới](evidence/p1-g1-onboarding-edge.log) xác nhận đúng nguyên văn lời chào Mutsugi sau magic link và lưu hồ sơ. Axe quét 8 route × 2 theme trên cùng bản dev.
- [Kiểm kê và baseline mới](repo-inventory.md). Kiểm HTTP production local xác nhận URL WAV G2 và bài nháp trả 404. [Log](evidence/final/public-boundary.log)
- [Lighthouse baseline](evidence/baseline/lighthouse.log) đã tự chạy lại, 21 lượt trên 7 route, exit 0. [Contrast CSS v3.0](evidence/final/contrast.log) qua kiểm tra giá trị trong Master Prompt và tỉ lệ WCAG. [Edge cuối](evidence/final/edge.log) kiểm lại luồng magic link và axe trên cả hai theme.
- Bản cuối qua [typecheck](evidence/final/typecheck.log), [lint](evidence/final/lint.log), [33 unit test](evidence/final/unit.log) và [build](evidence/final/build.log). Kiểm HTTP từ build này xác nhận `nosniff`, `no-referrer`, `DENY` và CSP chặn nhúng frame. CSP giới hạn nguồn script, rate limit và quy trình riêng tư vẫn cần hoàn thiện ở mục K.

| Tiêu chí | Hiện trạng | Bằng chứng | Kết quả | Việc cần làm |
|---|---|---|---|---|
| A · Phạm vi Phase 1 | Có bài nháp khách, magic link local, form onboarding một màn, FSRS nháp, tra chữ 人, tiếp tục local, số liệu có nguồn, PWA shell và tuỳ chọn giao diện. | [Ca Edge](evidence/p1-local-auth-journey.log), [G1](evidence/p1-030-g1.md) | FAIL | Bản được duyệt cần trọn lộ trình, lưu phiên/FSRS theo tài khoản, tra từ nhiều mục, báo lỗi, Google, giới thiệu và văn hóa cho mỗi bài. Kiểm khách học trong ≤3 bước và ≤90 giây. |
| B · 8 E2E Playwright | Một số luồng đã chạy bằng Edge CDP. | [Log local](evidence/p1-local-auth-journey.log) | FAIL | Cài Playwright theo quy trình dự án và tự động hóa đủ 8 luồng. |
| C · Mọi AI tắt | Luồng đã kiểm chạy dựa trên engine và FSRS nội bộ. | [G1](evidence/p1-030-g1.md) | FAIL | Cấu hình và chạy toàn bộ suite E2E trong chế độ AI tắt. |
| D · RLS | Suite lần này kiểm cả tám bảng `public`, gồm hàng cũ `study_events`. SQL kiểm mọi bảng `public` bật RLS và chặn thao tác chéo tài khoản. | [Log chạy lại](evidence/final/rls-public.log), [kết quả migration](evidence/p1-030-g1.md) | PASS | Chạy lại nếu thay đổi schema hoặc quyền. |
| E · Số bước | Có số bước điều hướng và tra chữ trên bản dev. | [Friction log](friction-log.md) | FAIL | Đo và tự động assert toàn bộ luồng chính trên bản tích hợp. |
| F · Axe, bàn phím, zoom, trạng thái | Axe sạch trên phạm vi tám route hiện có ở hai theme. | [Log local](evidence/p1-local-auth-journey.log) | FAIL | Kiểm năm trạng thái trên các trang có dữ liệu, bàn phím, zoom trình duyệt 200%/400%, trình đọc màn hình. |
| G · Ảnh chuẩn | Có 42 ảnh cũ. | [Ảnh P1-026](evidence/p1-026/) | FAIL | Tạo và duyệt lại ảnh 360/768/1280 × sáng/tối khi có dữ liệu. |
| H · Hiệu năng | Bản trước qua 21 lượt Lighthouse local và phép đo tương tác mô phỏng. | [Log P1-027](evidence/p1-027-lighthouse-isolated.log) | FAIL | Đo LCP, CLS, JS gzip và phép đo tương tác trên bản tích hợp cuối. |
| I · Nội dung qua §7.6 | Có bài 人 nội bộ và phiếu duyệt văn bản. | [Phiếu duyệt](content-review-packet.md) | FAIL | Đủ bài, schema/nguồn/quyền, pinyin, phạm vi chữ, đáp án, âm thanh và content-check. |
| J · Coverage và seeded | Có engine, FSRS và bộ sinh seeded. | [Test engine](../tests/lesson-engine.test.mjs), [Test SRS](../tests/srs.test.mjs) | FAIL | Báo coverage cho toàn bộ logic học, bao gồm pinyin và chọn câu, với ngưỡng ≥90%. |
| K · Bảo mật, riêng tư | Có RLS local và `.env.example`. | [Env mẫu](../.env.example), [G1](evidence/p1-030-g1.md) | FAIL | Xác minh CSP, rate limit, quét secret, xuất và xóa Phase 1, tích hợp chính sách tiếng Việt và tùy chọn analytics. |
| L · Chủ dự án | Chưa có chứng nhận duyệt gói hoàn chỉnh hoặc bảy ngày dùng thực tế. | [Hàng đợi](review-queue.md), [Dogfood](dogfood-log.md) | BLOCKED-chủ dự án | Duyệt nội dung và dùng liên tục 7 ngày. Xác nhận quyết định D5/D8 nếu nguồn âm thanh hoặc quyền nội dung thay đổi. |
