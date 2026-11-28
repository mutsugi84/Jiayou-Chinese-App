# G0 · Chuyển sang master prompt SDLC

## Tổng quan

Đã đọc bản 1.0 và phần bổ sung INV-01 về AI nghe–nói. Dùng [ledger SDLC](../ledger.md) làm trạng thái hiện hành. G0 đã có tài liệu và đầu ra để duyệt; Design Gate còn chờ chọn palette và duyệt baseline.

## Quyết định về phần hiện có

| Chỗ | Xử lý | Lý do |
|---|---|---|
| Prototype G0, ảnh, commit G1, Mailpit và RLS | Giữ | Bằng chứng lịch sử hữu ích và phạm vi đã kiểm thật |
| Nhánh và hướng dẫn, ledger | Cập nhật theo SDLC | Thêm dev/task branch, chỉ dẫn nguồn mới và trạng thái kiểm chứng riêng |
| Pilot G2 nháp | Giữ trong workspace, tách khỏi commit chuyển SDLC | Dùng lại các đoạn nghe/cue, ghi âm, khôi phục nháp và outbox khi chuyển ranh giới package |
| Scheduler và ôn G2 thử nghiệm | Có kế hoạch thay thế | Core planner tổng quát và ts-fsrs theo SDLC; lịch cũ chưa được gọi là FSRS |
| Schema cũ và người dùng local | Giữ | Migrations cũ vẫn là lịch sử; thay đổi thêm theo thứ tự, tránh mất tiến độ |
| Chuẩn trong nguồn cũ | Thêm registry đích và trạng thái xác minh | Tách khung năng lực, đề cương, đề nói, đề cũ và TOCFL |
| AI cho phần nói | Ghi thiết kế và task G5 | Chọn riêng theo tác vụ sau đo; dự phòng có giới hạn, giữ học lõi hoạt động |

Pilot G2 trước khi đổi đặc tả đã qua lint, typecheck, unit/smoke và build. Lần E2E chưa qua vì cổng 3000 trả về preview G1 đang chạy; lượt đó không dùng để đánh dấu G2 đã nghiệm thu. Phiên chuyển SDLC chỉ dùng cổng động loopback cho bản thiết kế.

## Kiểm tra

- `npm.cmd test` · 8/8 trong workspace có pilot G2; gồm hai test thiết kế SDLC (contrast cả sáu tổ hợp và HTTP assets/4 luồng).
- Edge headless trên Windows · bốn luồng ở 375×812 và 1440×900, chuyển đủ bước, đi đúng focus tiêu đề, không tràn ngang ở trạng thái kiểm. Preflight thiết bị thi và chia sẻ dùng mô phỏng thiết kế; chưa có UAT, screen reader hoặc thiết bị thật.
- CTI catalog mở được. Hai địa chỉ PDF đề cương CTI và PDF GF0025 không lấy được qua công cụ tra trong phiên này. Chưa trích bảng, chưa tính được checksum hay mẫu số. [CTI](https://www.chinesetest.cn/HSK) · [PDF CTI](https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf) · [PDF GF0025](https://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202103/W020210329527301787356.pdf)

| Palette | Mobile sáng · tối | Desktop sáng · tối |
|---|---|---|
| A Ngọc bích | [Sáng](sdlc/mobile-jade-light.png) · [Tối](sdlc/mobile-jade-dark.png) | [Sáng](sdlc/desktop-jade-light.png) · [Tối](sdlc/desktop-jade-dark.png) |
| B Chàm đậm | [Sáng](sdlc/mobile-indigo-light.png) · [Tối](sdlc/mobile-indigo-dark.png) | [Sáng](sdlc/desktop-indigo-light.png) · [Tối](sdlc/desktop-indigo-dark.png) |
| C Hổ phách | [Sáng](sdlc/mobile-amber-light.png) · [Tối](sdlc/mobile-amber-dark.png) | [Sáng](sdlc/desktop-amber-light.png) · [Tối](sdlc/desktop-amber-dark.png) |

## Chủ dự án và việc tiếp

Chạy `node scripts/serve.mjs` rồi mở http://127.0.0.1:4173/sdlc/. Duyệt bốn luồng, chọn palette và trả lời [OPEN_QUESTIONS](../OPEN_QUESTIONS.md). Chưa cần key AI ở mốc thiết kế. Khi chốt, thực hiện TASK-0002 (ranh giới workspace) rồi rà G1 theo yêu cầu mới trước khi nhận pilot G2 vào baseline.
