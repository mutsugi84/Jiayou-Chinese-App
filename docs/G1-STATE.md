# G1 · trạng thái thực thi

Workspace duy nhất: `C:/Users/LENOVO/Desktop/Jiayou Chinese`, nhánh `feat/p1-g1`.

| Task | Trạng thái | Bằng chứng |
|---|---|---|
| G1-00 · đưa nhánh về checkout chính | Đã chuyển nhánh | HEAD trước khi chuyển `e6a255a`, stash AI1 `5c5c4852bb2e86bb52d4b2c89fa89c7a5443484f`, kho cách ly 49 tệp |
| G1-01 · content-check | Qua kiểm tra tự động | `7e6823d`. Schema, liên kết, đối chiếu từ điển, âm thanh và CI. [Log](evidence/final/content-check.log) |
| G1-02 · học liệu 6 + 8 | Catalog qua kiểm tra tự động | `7e6823d`. 14 bài, 28 mục từ đối chiếu theo trang PDF nguồn có hash, 112 câu. Mỗi bài có cờ chưa có âm thanh. |
| G1-03 · logic học | Qua kiểm tra | `ccec5ad`. Parser pinyin, biến điệu và ngưỡng 90% cho lõi. [Coverage](evidence/final/coverage.log) |
| G1-04 · đồng bộ | Đã qua E2E và RLS local | `8164326`. Tái sử dụng `study_events`, idempotent theo event ID, hợp nhất tiến độ khách sau đăng nhập, thử lại khi online. |
| G1-05 · giao diện | Đã qua E2E thường và AI tắt | `8164326`. Catalog Thử nghiệm, tiếp tục, FSRS, tra từ, báo lỗi, onboarding, xuất và xóa fixture local. |
| G1-06 · bảo mật | Đã kiểm bảo mật local | `8164326`. Header giới hạn nguồn, rate limit cục bộ, secret scan, quyền riêng tư và tùy chọn thống kê cục bộ. |
| G1-07 · E2E | 8/8 thường, 8/8 AI tắt, axe sáng/tối và 54 ảnh qua kiểm tra | `94c7c92`. Edge qua Playwright, đủ ca §12.4, lượt AI tắt, axe, ảnh và số bước. |
| G1-08 · `pnpm g1:verify` | A–K PASS, thoát 0 | Mã nguồn `847420c`. Log có tiền tố `g1-verify-` tại `docs/evidence/final/`. |

Lượt xác nhận 01/12/2026 chạy 15 bước và thoát 0. Lighthouse CI qua 21 lượt trên 7 route production local. JS lớn nhất 169.514 byte, LCP lớn nhất làm tròn 2.431 ms. INP là số đo tương tác tổng hợp trên Edge. Axe kiểm tra reflow ở viewport 640px, dùng để mô phỏng vùng hiển thị ở 200%. CI từ xa và thiết bị vật lý chưa được xác nhận.

Tiếp theo: chủ dự án tự kiểm 30 phút và dùng 7 ngày theo [FINAL-HUMAN-TODO](../FINAL-HUMAN-TODO.md). Duyệt 14 bài là tùy chọn theo quyết định hiện tại. Google tắt, âm thanh có cờ chưa có và học liệu có nhãn Thử nghiệm. Xem [decision log](decision-log.md).

## P1.5 · B-01 (01/12/2026)

Hôm nay có ô tra từ (`/lookup?q=`), nút "Ôn nhanh", lưới cấp thật (Pinyin, HSK 1) với trạng thái hoạt động "Có · Thử nghiệm"/"Chưa có", và trang công khai `/nguon`. Thêm e2e `09` và route `/nguon` vào axe/ảnh. `pnpm g1:verify` chạy lại 15/15 bước PASS, tiêu chí A–K PASS ([log](evidence/final/)). Chưa xác nhận: thử 5 giây với người thật, CI từ xa, thiết bị thật.
