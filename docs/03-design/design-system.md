# Design Gate

Chủ dự án đã chọn **xanh lá và trắng**, với nền xanh rất nhạt, thẻ trắng và nút xanh lá. Trang học dùng chế độ sáng mặc định. Prototype SDLC giữ lựa chọn sáng/tối để duyệt và hai palette tham chiếu. CSS token dùng chung cho trang học thử, app Next.js và prototype SDLC. Xem [ADR palette](../adr/0013-palette.md).

Chạy `node scripts/serve.mjs` rồi mở http://127.0.0.1:4173/sdlc/. Chọn từng luồng, thử kích thước mobile/desktop, đổi sáng/tối. Kiểm màu chữ trên nền, chữ trên nút và focus. Bản xem trước mô phỏng thiết bị thi và chia sẻ, dùng dữ liệu nháp. Chủ dự án đã duyệt bốn luồng ngày 28/11/2026.

Điều hướng, trạng thái và checklist theo §3.6 và Phụ lục A.2. App production cần tiếp tục chuẩn hóa component, /dev/ui, theme/safe-area, axe, zoom, reduced motion và test thiết bị trước chốt.
