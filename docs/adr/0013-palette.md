# ADR 0013 · Xanh lá và trắng

**Quyết định của chủ dự án.** Giao diện chính dùng thẻ trắng, nền xanh rất nhạt và xanh lá cho nút chính, thương hiệu và focus. Trang học mở sáng kể cả khi hệ thống đặt chế độ tối. Bản duyệt thiết kế giữ công tắc sáng/tối để thử nghiệm.

Dùng token chung ở `packages/ui/tokens/palettes.css`. Giao diện tham chiếu cung cấp hướng màu; Jiayou dùng bố cục riêng. Nếu đổi tông, sửa token chung rồi chạy lại kiểm tương phản và preview desktop/mobile.
