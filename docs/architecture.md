# Kiến trúc

G0 chạy static HTML/CSS/JS và phục vụ qua Node loopback. Học liệu được tách khỏi logic hiển thị. Prototype giữ câu trả lời trong phiên và dùng hash cho điều hướng. G1 thay bằng modular monolith theo [ADR-001](adr/001-baseline.md).

Luồng G1/G2 dự kiến: route → module domain → lớp lưu local hoặc API có quyền. Event học có ID ổn định, gắn revision, lưu cùng outbox theo transaction. Máy chủ dedupe trước ack và reconcile. Guest và user có namespace local riêng. Retry, restore và xung đột phải có bài test trước khi chạy staging.

## Hợp đồng đầu tiên

Fixture có ID ổn định, revision, outcome, cờ nháp, metadata nguồn/quyền và tham chiếu đáp án. Outcome có điều kiện, can-do và tín hiệu quan sát. G1 xác thực schema tại biên. G2 thêm audio hash, pack manifest, attempt/checkpoint và event IDs. Gửi đề xuất migration/test khi thay hợp đồng chung.
