# Kế hoạch G1 · Master Prompt v3.0

| Thẻ | Làn | Việc và tiêu chí có thể đo | Bằng chứng cần nộp |
|---|---|---|---|
| P1-022 | A/F | Giữ dữ liệu hồ sơ và sự kiện cũ, suite 7 bảng trên `public` xanh | [Đã có bằng chứng local](evidence/p1-030-g1.md) |
| P1-017/018 | B | Đúng nguyên văn lời chào Mutsugi, chọn năm cách xưng hô, bỏ qua không bắt nhập tên, dùng i18n | Typecheck/lint/test/build và ca lưu tên trên Edge hoặc Playwright |
| P1-001–006 | D | Xuất đủ gói Pinyin/thanh điệu và 8–10 bài chặng HSK 1, mỗi bài 8–16 tương tác và qua §7.6 | Log content-check, giấy phép/nguồn âm thanh, phiếu duyệt |
| P1-007–010 | C | Nối seeded, chấm và FSRS với dữ liệu gói, coverage logic ≥90% | Kiểm thử và báo cáo coverage |
| P1-011–023 | A/B/C | Khách vào bài ngay, lưu phiên xuyên thiết bị, tra ≤2 chạm, báo lỗi ≤2 chạm, giữ shell PWA, có xuất/xóa tiến độ | Trình duyệt, truy vấn local và số bước |
| P1-024–028 | F | 8 E2E xanh có chế độ AI tắt, axe và kiểm tay, ảnh đủ ma trận, Lighthouse đạt ngưỡng | Log E2E, ảnh chuẩn, báo cáo hiệu năng, friction log |
| P1-029/030 | F | Có nhật ký 7 ngày do chủ dự án ghi, audit cập nhật nguồn bằng chứng và trạng thái mỗi hàng | Dogfood, duyệt nội dung và audit |
