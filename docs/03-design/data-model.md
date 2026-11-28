# Mô hình dữ liệu

Scope guest hoặc user; ID ổn định, version, append-only event; retry theo khóa idempotency, ack mới xóa trạng thái chờ. Event hiện tại theo user+event ID. Thiết kế language_id mặc định zh, profile/đề/tiến độ theo cổng, migration expand-only. Nháp hai thiết bị giữ cả bản khi xung đột. Audio riêng mặc định, MIME/size/retention theo policy. Pack có version, hash, bytes và dependencies.
