# Nhật ký quyết định · Phase 1

## Quyết định của chủ dự án · 01/12/2026

- D1: giữ repo; nhánh làm việc feat/p1-g1; mã ngoài phạm vi P1 đưa vào legacy/ hoặc đặt sau feature flag TẮT.
- D2: Tailwind đọc token từ packages/ui. D4: magic link + khách học ngay. D6: "Tớ–Cậu".
- D5: âm thanh dùng TTS có nhãn "Giọng máy"; nếu không tạo được âm thanh thì dùng cờ "audio: chưa có" (mục 12.3), UI hiển thị "Chưa có âm thanh". Không để âm thanh chặn việc khác.
- D8: giấy phép nội dung tự soạn tạm là "giữ toàn bộ bản quyền" cho tới khi chủ dự án chọn khác.
- D10: Phase 1 không có linh vật.
- Google OAuth: HOÃN sang sau G1 (chỉ magic link). Giữ code đường dẫn Google nếu đã có, ẩn nút Google sau feature flag TẮT.
- Phạm vi nội dung G1: Pinyin & thanh điệu (6 chủ đề) + 8 bài HSK 1. Các gói Gọi món, Chào hỏi, G2... của AI trước là NGOÀI phạm vi: chuyển vào legacy/ hoặc flag tắt.
- Nội dung đạt trạng thái tối đa `auto-checked`, phát hành với nhãn "Thử nghiệm". KHÔNG được tự gán `owner-reviewed`/`expert-reviewed`.

Nhánh `feat/p1-g1` đã chuyển vào checkout chính. Thay đổi chưa commit AI1 được giữ nguyên trong stash `5c5c4852bb2e86bb52d4b2c89fa89c7a5443484f` và nhánh lịch sử tại `209715f`. Kho cách ly 49 tệp vẫn nằm ngoài public và bị Git bỏ qua.

| Ngày | Quyết định | Lý do |
|---|---|---|
| 01/12/2026 | Dùng Master Prompt v3.0 trên nhánh `feat/p1-g1` | Checkout còn chứa bằng chứng và CI từ SDLC trước đây. Audit G1 áp tiêu chí v3.0. |
| 01/12/2026 | Giữ form hồ sơ sau đăng nhập ở một màn, dùng mặc định Tớ – Cậu và cho bỏ qua | Đáp ứng ngân sách onboarding và D6. Trạng thái bỏ qua không tự ghi tên thay người học. |
| 01/12/2026 | Dùng nguyên văn lời chào mẫu §5.2 cho Tớ – Cậu | Lời chào cũ đã rút ngắn. UI v3.0 lấy chuỗi và cách xưng hô từ bản dịch tiếng Việt. |
| 01/12/2026 | Bản Master Prompt ở gốc thắng khi có khác biệt và bản trong docs sao nguyên văn | Sửa câu analytics §1.3 theo yêu cầu chủ dự án. Xác minh SHA-256 trùng nhau. |
| 01/12/2026 | Tách tài liệu HSK chưa rõ quyền khỏi public và đóng băng WAV G2 ở legacy | G1 chỉ phục vụ phạm vi Phase 1. Giữ nội dung nguồn để xem xét quyền và giữ kiểm thử checksum cho fixture G2. |

Các quyết định đã được chủ dự án phê duyệt vẫn được tra từ nhật ký checkout chính. Các hàng trên ghi quyết định triển khai của nhánh này.

## Phase 1.5 · 01/12/2026

Chủ dự án chọn [Đèn lồng](design/directions/03.html) trong phiên. §11.1 điểm 2 chuyển sang bản sắc tươi vui, năng động, giỏi giang theo palette Đèn lồng. §11.2 dùng bảng màu mới. D10 chuyển sang linh vật gốc Tiểu Long. §11.1 điểm 1 giữ một hành động chính và cho phép minh họa bổ trợ. §5.4 thêm chuyển động ngắn và phản hồi của linh vật, có phương án tĩnh. Dữ liệu học và chính sách RLS tiếp tục dùng nguồn Phase 1.

## P2 · 02/12/2026

Chủ dự án duyệt phân phối bộ dữ liệu nét theo Arphic, giữ giấy phép nguyên văn và cung cấp bản tải toàn bộ. Chưa có bản ghi giọng người được cung cấp. Giữ nhãn giọng thiết bị hoặc chưa có âm thanh.
