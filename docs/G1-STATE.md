# G1 · trạng thái thực thi

Workspace duy nhất: `C:/Users/LENOVO/Desktop/Jiayou Chinese`, nhánh `feat/p1-g1`.

| Task | Trạng thái | Bằng chứng |
|---|---|---|
| G1-00 · đưa nhánh về checkout chính | Đã chuyển nhánh | HEAD trước khi chuyển `e6a255a`, stash AI1 `5c5c4852bb2e86bb52d4b2c89fa89c7a5443484f`, kho cách ly 49 tệp |
| G1-01 · content-check | Qua kiểm tra tự động | Schema, liên kết, đối chiếu từ điển, âm thanh và CI. [Log](evidence/final/content-check.log) |
| G1-02 · học liệu 6 + 8 | Catalog qua kiểm tra tự động | 14 bài, 28 mục từ đối chiếu theo trang PDF nguồn có hash, 112 câu. Mỗi bài có cờ chưa có âm thanh. Chưa nối runtime. |
| G1-03 · logic học | Đang làm | Có parser pinyin và biến điệu với test riêng. Còn ngưỡng coverage theo CI và nối vào vòng học. |
| G1-04 đến G1-07 | Chưa xác minh hoàn thành | Đồng bộ, luồng, bảo mật, E2E |
| G1-08 · `pnpm g1:verify` | Chưa chạy qua | Các bước và bằng chứng còn thiếu |

Tiếp theo: nối catalog vào vòng học và mở rộng cơ chế đồng bộ. Các quyết định mới nhất ở [decision-log](decision-log.md).
