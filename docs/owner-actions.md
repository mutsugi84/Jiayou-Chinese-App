# Việc chủ dự án cần làm theo cổng

## G0 SDLC · duyệt thiết kế

1. Chạy `node scripts/serve.mjs` và mở http://127.0.0.1:4173/sdlc/. Nếu cổng bận, đặt `$env:JIAYOU_PREVIEW_PORT='4174'` rồi chạy lại với cổng mới.
2. Palette xanh lá và trắng đã được chọn. Thử bốn luồng và ghi luồng muốn sửa. Điều khiển chỉ đổi bản xem trước, Ctrl+C dừng server.
3. Cho biết giờ/tuần, tình trạng có người duyệt học liệu và mục đích sử dụng hosting. Các quyết định này nằm ở [OPEN_QUESTIONS](OPEN_QUESTIONS.md). Trong lúc chờ, tiếp tục xác minh nguồn và chuẩn bị task nền G1.

| Khi | Việc cần quyết hoặc cung cấp | Công việc có thể tiếp tục |
|---|---|---|
| Push đầu | Chốt danh sách file công khai và tài khoản có quyền push; mặc định master prompt được giữ local. Kiểm nhánh main trên GitHub sau push. | Prototype, test, chuẩn và ledger. |
| G1 toolchain | Khi môi trường agent thiếu mạng hoặc Docker API, cấp quyền phù hợp hoặc chạy kiểm tra pnpm và docker info trên máy chủ dự án. | Design system và hợp đồng domain. |
| Trước beta | Chọn Supabase project Jiayou, sender/domain và nơi giữ secrets. Đối chiếu project ref, reset mail, rollback và smoke staging. | Test migration và inbox local. |
| Trước công bố học liệu | Mời giáo viên Việt, biên tập bản xứ và reviewer khảo thí phù hợp. Xác nhận quyền nguồn/audio, ký theo revision. | Chuẩn bị phiếu review, validator, fixture nội bộ. |
| Trước mở beta/cộng đồng | Chốt độ tuổi, consent, retention, moderation và cohort; hỗ trợ iPhone/Android thật. | Kiểm quyền, thử nhiệm vụ riêng tư, chuẩn bị kịch bản thiết bị. |
| AI/native nếu chọn | Cấp key qua env và quyết ngân sách, thiết bị và quyền store. | AI-off, PWA và benchmark fixture. |

## P4 · mô phỏng đến staging thật

- [ ] Chọn 5–10 người thật để đóng vai thi thử HSK1 trên staging.
- [ ] Cung cấp thiết bị iOS/Android/desktop để thử preflight loa/mic.
- [ ] Cấu hình SMTP thật nếu cần magic link cho cohort.
- [ ] Xác nhận phép chạy A/B hai cohort trên staging.
- [ ] Thử export và xóa tài khoản bằng hai tài khoản staging.
- [ ] Chạy Lighthouse trên Preview thật.
- [ ] Diễn tập runbook AI hỏng, quota và secret.
- [ ] Duyệt form HSK1 trước khi công bố là đề chính thức; hiện tại chỉ mô phỏng.
