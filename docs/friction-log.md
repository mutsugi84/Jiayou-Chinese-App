# Nhật ký số thao tác Phase 1

01/12/2026 · Edge headless trên Windows · production build local chạy tại `127.0.0.1:3101` · thao tác mô phỏng. Ngân sách từ Master Prompt v3.0 §4.2. [Log trình duyệt](evidence/p1-028-friction-browser.log).

| Luồng | Ngân sách | Kết quả đo | Trạng thái |
|---|---:|---|---|
| Mở lần đầu → trả lời câu đầu | ≤ 3 thao tác và ≤ 90 giây | Chưa có câu hỏi có thể trả lời trên checkout này | Chờ gói P1 và tích hợp engine |
| Onboarding | ≤ 5 màn | Checkout này chưa có luồng tên gọi và mục tiêu | Chưa đo |
| Bắt đầu / tiếp tục bài | 1 thao tác | 1 thao tác từ Trang chủ đến `/lesson`, chỉ thấy trạng thái thiếu học liệu | Mới đo điều hướng |
| Bắt đầu ôn | 1 thao tác | 1 thao tác từ Trang chủ đến `/review`, chỉ thấy trạng thái chưa có thẻ | Mới đo điều hướng |
| Trả lời → phản hồi → tiếp | 2 thao tác | Chưa có câu hỏi tương tác | Chưa đo |
| Tra từ từ bài | ≤ 2 thao tác | Chưa có popup từ điển trong bài | Chưa đo |
| Đăng ký / đăng nhập | ≤ 3 thao tác | Chưa tích hợp xác nhận magic link và Google trong checkout này | Chưa đo |
| Đổi lộ trình / mục tiêu | ≤ 3 thao tác | Chưa có điều khiển mục tiêu | Chưa đo |
| Báo lỗi nội dung | ≤ 2 thao tác | Chưa có nút gửi báo cáo trên thẻ đang học | Chưa đo |
