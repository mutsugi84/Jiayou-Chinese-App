# Việc cần người thật trước khi phát hành Jiayou Chinese

## G1 v3.0 · Nội bộ

1. Duyệt các gói Phase 1 hoàn chỉnh theo phiếu duyệt trên nhánh G1. Ghi phiên bản, người duyệt, ngày và kết luận. Xác nhận quyền của âm thanh trước khi duyệt gói.
2. Khi có bản đủ dữ liệu, tự kiểm khoảng 30 phút theo §14.4. Mở thử luồng khách và đếm thao tác, kiểm năm thẻ bất kỳ, ngắt mạng giữa bài rồi kiểm khi kết nối lại.
3. Dùng bản tích hợp 7 ngày liên tục và ghi nhật ký dogfood. Đối chiếu audit G1 trước khi chấp nhận cổng.

## Phát hành ngoài phạm vi G1

RC dùng để nghiệm thu nội bộ. Thực hiện trên đúng bản Preview được bảo vệ và ghi bằng chứng theo SHA.

1. **Xác nhận quyền học liệu.** Mở `docs/reviews/ai1/goi-mon-r2-teacher-packet.md` và `docs/reviews/ai1/chao-hoi-r1-teacher-packet.md` trên `dev`. Ghi nguồn và bằng chứng quyền văn bản, giọng và WAV theo từng revision. Làm tương tự cho các gói dự định công bố.
2. **Nhờ đúng hai vai duyệt.** Gửi phiếu và học liệu cho giáo viên người Việt và biên tập viên tiếng Trung. Mỗi người ghi tên, vai trò, ngày, revision và kết luận. Nhờ chuyên gia khảo thí duyệt đề/rubric nếu mở luyện thi.
3. **Cấp quyền Preview đúng dự án.** Kiểm GitHub repo và GitHub Environment `staging`, Vercel project và Supabase staging của Jiayou theo `docs/runbooks/runbook.md`. Cấp cấu hình cần thiết trong dashboard, xác nhận SHA Preview, dùng tài khoản thử để mở đăng nhập Google và xác nhận email trong inbox thật. Ghi kết quả đã che dữ liệu cá nhân.
4. **Thử PWA trên thiết bị thật.** Mở Preview HTTPS trên Safari iPhone/iPad và Chrome Android. Cài PWA, tải gói Gọi món, bật máy bay, mở lại bài, phát audio, giữ câu viết dở, bật mạng và kiểm lượt đồng bộ chỉ tính một lần. Kiểm mic, zoom và VoiceOver/TalkBack. Ghi thiết bị, OS, trình duyệt và pass/fail/skip.
5. **Mời ít nhất 5 người thử.** Cho mỗi người tự mở và hoàn thành một bài đã duyệt. Ghi thời gian, bước mắc, phản hồi ẩn danh và SHA. Chuyển lỗi cản trở học hoặc lỗi truy cập vào báo cáo nghiệm thu.
6. **Quyết định phạm vi AI, cộng đồng và cấp thi.** Ghi phần nào được mở, chính sách tuổi, đồng thuận, lưu dữ liệu và moderation. Nếu mở chấm thanh điệu, thu tối thiểu 300 bản ghi có đồng thuận và nhãn chuyên môn. Nếu mở cấp thi, xác nhận nguồn chính thức và quyền của tài liệu sử dụng.
7. **Duyệt phát hành công khai sau nghiệm thu.** Xem kết quả CI, smoke staging, phục hồi/rollback đã diễn tập và báo cáo audit. Ghi quyết định cùng SHA và phạm vi đã duyệt. Giữ Preview nội bộ nếu một điều kiện phát hành còn mở.
