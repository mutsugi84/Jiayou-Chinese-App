# Kiến trúc

G0 chạy static HTML/CSS/JS qua Node loopback. G1 dùng Next.js App Router, Supabase local và IndexedDB theo [ADR-001](adr/001-baseline.md).

G1 ghi mỗi lượt học và trạng thái chờ gửi thành một bản ghi IndexedDB theo khóa `[scope, event.id]`. Guest dùng namespace riêng. Khi có tài khoản, người học có thể chọn nhập các lượt guest. API xác thực session, đối chiếu scope, kiểm schema, rồi lưu qua RLS theo khóa `(user_id, event_id)`. Client chỉ đánh dấu đã gửi sau ack. Cơ chế thử lại chạy khi mở app, có mạng lại, cửa sổ được focus hoặc bấm Đồng bộ. Hướng đồng bộ G1 đi từ thiết bị lên máy chủ.

Service worker lưu Hôm nay và asset build công khai. API, tài khoản và liên kết xác thực luôn dùng mạng. Khi khởi động offline mà chưa xác minh được session, app chỉ mở phạm vi guest. Next.js chạy ở loopback. Supabase dùng API 55321, DB 55322 và Mailpit 55324.

## Hợp đồng đầu tiên

G1 dùng pack ID, revision và schema version. API kiểm định dạng event ID, choice ID, revision và thời gian trước khi ghi. G2 thêm audio hash, pack manifest tải về, attempt checkpoint và kiểm reconcile khi nhiều thiết bị sửa dữ liệu. Gửi đề xuất migration/test khi thay hợp đồng chung.
