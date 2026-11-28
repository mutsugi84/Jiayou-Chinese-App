# Kiến trúc

G0 chạy static HTML/CSS/JS qua Node loopback. G1 dùng Next.js App Router, Supabase local và IndexedDB theo [ADR-001](adr/001-baseline.md).

G1 ghi mỗi lượt học và trạng thái chờ gửi thành một bản ghi IndexedDB theo khóa `[scope, event.id]`. Guest dùng namespace riêng. Khi có tài khoản, người học có thể chọn nhập các lượt guest. API xác thực session, đối chiếu scope, kiểm schema, rồi lưu qua RLS theo khóa `(user_id, event_id)`. Client chỉ đánh dấu đã gửi sau ack. Cơ chế thử lại chạy khi mở app, có mạng lại, cửa sổ được focus hoặc bấm Đồng bộ. Hướng đồng bộ G1 đi từ thiết bị lên máy chủ.

Service worker lưu Hôm nay và asset build công khai. API, tài khoản và liên kết xác thực luôn dùng mạng. Khi khởi động offline mà chưa xác minh được session, app chỉ mở phạm vi guest. Next.js chạy ở loopback. Supabase dùng API 55321, DB 55322 và Mailpit 55324.

## Hợp đồng đầu tiên

G2 dùng pack ID, revision và schema version. API giữ nguyên revision 1 hoặc 2 khi đồng bộ lượt cũ/mới. IndexedDB v2 thêm hồ sơ theo scope, gồm mục tiêu, kế hoạch, checkpoint và lịch ôn. Nộp bài ghi lượt học (ID của checkpoint) và xóa checkpoint của lượt đó trong cùng giao dịch. Câu viết, mục tiêu và lịch ôn lưu trên thiết bị; chỉ sự kiện nộp bài được gửi lên Supabase.

Shell lưu nội dung text và asset ứng dụng. Gói Gọi món bổ sung WAV dùng cache riêng theo revision, kiểm byte và SHA-256 trước khi lưu và khi đọc. Audio offline được phát từ Blob URL đã kiểm, còn cache tài khoản và API vẫn đi qua mạng như G1. Nếu shell chưa sẵn sàng hoặc audio bị thu hồi, UI báo trạng thái, có transcript và tải lại. Đồng bộ hai chiều và giải quyết nháp xung đột nhiều thiết bị thuộc cổng sau.
