# Bằng chứng Phase 2 · local

- `npm.cmd run content-check` xanh cho P1 và danh mục P2 đang dùng. Gói từ chức năng nằm trong thư mục nháp cùng lý do giữ lại.
- `npm.cmd test` xanh 76/76. Có ca FSRS, CSV hai chiều, chấm nét xác định, bộ thủ và sổ âm.
- `supabase migration up --workdir .` trên Docker Jiayou ở 127.0.0.1:55322 áp `20261202090000`. SQL fixture `supabase/tests/phase2-rls.sql` chạy qua và rollback, kiểm đọc thẻ của mình, cô lập tài khoản và chặn thẻ liên kết bộ có chủ khác.
- `node scripts/g1-rls.mjs` xanh trên cùng database local.
- Ảnh P2 ở `visual/`, từ Edge local ở chiều rộng 390 px. Kiểm thử dùng dữ liệu danh mục thật và thẻ do fixture trình duyệt tạo.

G2 còn mở. Dữ liệu nét chỉ bật mặc định trong môi trường phát triển, nội dung mang nhãn Thử nghiệm và giọng đọc dựa vào thiết bị.

## Edge local và phép đo build

- CSV: một thẻ khách nhập từ tệp test, xuất lại, mở phiên ôn và chấm khi mạng ngoài loopback bị chặn. [Log](guest-csv-edge.log).
- Kiểm trình duyệt khác: bài đọc chạm tra, tải PDF có đầu tệp PDF và trang in có 10 ô mỗi dòng, luyện nét 一 nhận đúng hướng và từ chối hướng ngược, axe sáng/tối trên 12 route.
- Kiểm riêng HTML production local ở cổng 3100: gzip các chunk JS khởi đầu được liệt kê trong HTML, bỏ script noModule. Bộ thẻ 163.035 B, Ôn từ vựng 165.410 B, thẻ từ `/tu/hello` 169.724 B, bài đọc mẫu 148.243 B và `/viet/一` 146.275 B. Phép đo không tính tiêu đề HTTP hoặc đánh giá LCP trên các route P2.

## Xác minh trên worktree P2 riêng

- `node node_modules/@playwright/test/cli.js test phase2.spec.mjs`: 4/4 trên Edge, 24 ảnh sáng/tối. Có ca CSV và ôn, chạm tra và tải PDF, chấm nét đúng/sai, axe.
- `pnpm build`: xanh, tạo 265 trang. `pnpm test:g1-friction`: 9 luồng trong ngân sách. `pnpm test:g1-security`: 1/1 và quét bí mật xanh.
- Build của lượt G1 trên checkout chính bị ngắt khi thư mục được chuyển sang P3 và xuất hiện import `@jiayou/content-schema/listening` chưa hoàn chỉnh. Build trong worktree P2 đã qua riêng. Lượt G1 cô lập trước bản sửa CTA khách có 8/9 hành trình đạt. Ca khách đã được kiểm lại qua liên kết HTML.

Lượt cuối trên mã cd1243f: **pnpm g1:verify PASS A–K**, mã thoát 0. Xem [log G1](../final/). E2E thường 9/9 và AI-off 9/9, Lighthouse, build, đo thao tác và kiểm bảo mật đều xanh.
