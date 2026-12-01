# ADR-001: Dùng ts-fsrs cho SRS

- **Trạng thái:** Chấp nhận
- **Phạm vi:** `packages/core` — P1-008

## Bối cảnh

Phase 1 yêu cầu lịch ôn FSRS. Tự đặt khoảng cách ôn sẽ tạo một thuật toán khác và không đáp ứng yêu cầu.

## Quyết định

Dùng `ts-fsrs` phiên bản `5.2.0` trong `@jiayou/core`, chỉ gọi API lập lịch và cung cấp thời điểm hiện tại tường minh để kết quả có thể kiểm thử lặp lại. Không thêm optimizer hoặc dịch vụ ngoài.

## Cân nhắc

- Bản phát hành `6.0.1` yêu cầu Node.js từ 24; dự án đang chốt Node 22.15.0 nên không tương thích.
- Metadata npm của `5.2.0` khai báo Node.js từ 18, giấy phép MIT và kích thước unpacked 482.843 byte. Như vậy bản này tương thích runtime dự án.
- FSRS dựa trên package đã được chỉ định trong stack. Không tự triển khai hay thay đổi công thức SRS.
- Cấu hình lịch và phiên bản thuật toán cần được lưu cùng dữ liệu thẻ trước khi đồng bộ sang dịch vụ khác.

## Nguồn

- Metadata phát hành: https://registry.npmjs.org/ts-fsrs/5.2.0
- Dự án upstream: https://github.com/open-spaced-repetition/ts-fsrs
