# Việc chủ dự án cần làm theo cổng

| Khi | Việc cần quyết hoặc cung cấp | Công việc có thể tiếp tục |
|---|---|---|
| Push đầu | Chốt danh sách file công khai và tài khoản có quyền push; mặc định master prompt được giữ local. Kiểm nhánh main trên GitHub sau push. | Prototype, test, chuẩn và ledger. |
| G1 toolchain | Khi môi trường agent thiếu mạng hoặc Docker API, cấp quyền phù hợp hoặc chạy kiểm tra pnpm và docker info trên máy chủ dự án. | Design system và hợp đồng domain. |
| Trước beta | Chọn Supabase project Jiayou, sender/domain và nơi giữ secrets. Đối chiếu project ref, reset mail, rollback và smoke staging. | Test migration và inbox local. |
| Trước công bố học liệu | Mời giáo viên Việt, biên tập bản xứ và reviewer khảo thí phù hợp. Xác nhận quyền nguồn/audio, ký theo revision. | Chuẩn bị phiếu review, validator, fixture nội bộ. |
| Trước mở beta/cộng đồng | Chốt độ tuổi, consent, retention, moderation và cohort; hỗ trợ iPhone/Android thật. | Kiểm quyền, thử nhiệm vụ riêng tư, chuẩn bị kịch bản thiết bị. |
| AI/native nếu chọn | Cấp key qua env và quyết ngân sách, thiết bị và quyền store. | AI-off, PWA và benchmark fixture. |
