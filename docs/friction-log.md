# Nhật ký số thao tác Phase 1

### Bổ sung ngày 01/12/2026 · Edge, fixture nội bộ

- Vào bài đầu theo chuỗi Trang chủ → Học → Bắt đầu → chọn đáp án. Có ba lần kích hoạt trước hoặc tại đáp án đầu tiên. Chưa đo thời gian của người học thật.
- Tra chữ 人 trong bài bằng một lần kích hoạt bảng tra. Đăng nhập email bằng nhập email, gửi liên kết và mở link trong Mailpit. Sau xác thực có một thao tác riêng để nhập mốc học khách.
- Tên, mục tiêu, trình độ và thời lượng nằm trên một màn tài khoản. Ca kiểm chứng đã nhập tên và lưu. Đây là bản dev, dùng học liệu nháp và tài khoản fixture.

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

<!-- G1-FRICTION-BEGIN -->
## Playwright · bản G1 local

Lượt đo trên catalog Thử nghiệm, tài khoản và mail fixture. Nguồn là log E2E trong g1:verify. Thao tác báo lỗi đo khi đã đăng nhập.

| Luồng | Số thao tác hoặc màn | Ngân sách |
|---|---:|---:|
| first-question | 3 | 3 |
| onboarding-screens | 1 | 5 |
| new-lesson | 1 | 1 |
| open-review | 1 | 1 |
| answer-and-continue | 2 | 2 |
| dictionary | 1 | 2 |
| sign-in | 3 | 3 |
| change-goal | 3 | 3 |
| report-card | 2 | 2 |
<!-- G1-FRICTION-END -->
