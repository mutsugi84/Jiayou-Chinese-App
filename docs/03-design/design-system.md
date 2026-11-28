# Design Gate

Ba phương án xem trong cùng prototype: **A Ngọc bích** (xanh trên giấy ấm, kế thừa G0), **B Chàm đậm** (xanh tím trên nền xám tím), **C Hổ phách** (nâu hổ phách trên nền giấy vàng). Mỗi phương án có sáng và tối. CSS token là nguồn của mẫu thiết kế, lựa chọn runtime chờ ADR.

Chạy `node scripts/serve.mjs` rồi mở http://127.0.0.1:4173/sdlc/. Chọn từng luồng, thử kích thước mobile/desktop, đổi sáng/tối. Kiểm màu chữ trên nền/chính, chữ trên nút và focus. Bản xem trước mô phỏng thiết bị thi và chia sẻ, dùng dữ liệu nháp. Chủ dự án chọn palette và duyệt bốn luồng.

Điều hướng, trạng thái và checklist theo §3.6 và Phụ lục A.2. App production cần tiếp tục chuẩn hóa component, /dev/ui, theme/safe-area, axe, zoom, reduced motion và test thiết bị trước chốt.
