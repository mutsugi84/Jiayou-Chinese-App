# Nghiên cứu đối thủ · F-02 (cập nhật 01/12/2026)

**Phạm vi:** chỉ cấu trúc trang, luồng, bố cục, cách tạo động lực. Không lưu từ vựng, câu, audio, hình hay bài học của đối thủ; dữ liệu thô đã xóa sau khi trích cấu trúc. Con số trên trang đối thủ không được dùng làm dữ kiện.

## Nguồn và giới hạn (nói thật)

| Nguồn | Trạng thái |
|---|---|
| **WaterCrawl** (self-host Docker, bản clone `C:\Users\LENOVO\tools\watercrawl`, ngoài repo) | **Đã chạy thật 01/12/2026.** Giấy phép MIT kèm điều khoản cấm chạy dịch vụ thương mại cạnh tranh; dùng nội bộ nghiên cứu là hợp lệ. Cần sửa 2 chỗ ở bản clone: thay image MinIO (đã bị gỡ khỏi Docker Hub) bằng `bitnamilegacy/minio:2024.11.7`, và đổi CRLF→LF cho script nginx. Đã `docker compose stop` sau khi xong. |
| Crawl cấu trúc (WaterCrawl, độ sâu 1, ≤ 4 trang/site, sau khi đọc `robots.txt`) | Baolingo (render JS được), Hanbeego, HiHSK, HelloChinese |
| Spage | **Không crawl**: `robots.txt` ghi `ai-train=no`. Chỉ ảnh chụp chủ dự án + một lần đọc trang chủ. |
| Ảnh chụp của chủ dự án | Spage, Baolingo, HiHSK, Hanbeego |
| Tự dùng thử trên thiết bị | **Chưa làm** → số bước là `needs_verification`. Trang sau đăng nhập (bài học, ôn, nói) không crawl được. |

## Cấu trúc trang chủ

| | HiHSK | Hanbeego | Spage | HelloChinese | Baolingo (đã đăng nhập) |
|---|---|---|---|---|---|
| Mở đầu | hero + thẻ từ mẫu có nút nghe + chọn cấp | khung chào + "Bắt đầu miễn phí" | hero + mẫu bài có phản hồi + mascot | "No. 1" + nút tải app | "Chào mừng trở lại" |
| CTA | Bắt đầu học ngay / Khám phá khóa học | Đăng ký ngay / Bắt đầu học ngay | Học thử ngay / Đăng nhập Google | chỉ tải app | Ôn tập nhanh |
| Học thử không tài khoản | có (game, widget) | một phần (từ điển, video) | **có, 5 phút** | không | — |
| Khối chính | game → lưới 12 mục → số liệu → CTA | **từ điển** → video → bài đề xuất → chuỗi ngày → thử thách → xếp hạng → lộ trình cấp → FAQ | lưới tính năng → ba bước → kiểu bài → lộ trình → danh hiệu → trò chơi → FAQ | 6 tính năng → ảnh màn hình → đánh giá | Ôn nhanh → **lịch 90 ngày** → mốc thưởng → xếp hạng |
| Tiền | Nâng cấp, quảng cáo | quảng cáo chéo, **giá: mở khóa HSK 2–9 + AI Tutor** | quảng cáo, mã giảm giá | gói trả phí trong điều khoản | cửa hàng, **Premium** |
| Số liệu không kiểm chứng | "50.000+", "98% đỗ" | "1.253+ bài" | "2.661 người đã học" (hai trang ghi hai số) | "20.000.000+ users" | — |

**Trang con đáng chú ý (WaterCrawl):** HiHSK có trang *Bảng phát âm* (hướng dẫn tra cứu + 4 thanh), *Cây gia phả chữ Hán* (tách bộ nghĩa / gốc âm) và *Đọc truyện thành ngữ*, mỗi trang kết bằng FAQ. Hanbeego có trang *Bản quyền nội dung* (mục Học liệu, Công nghệ, Hình minh họa, Phát âm, Báo lỗi nội dung). Baolingo có trang *Nhiệm vụ hàng ngày*, *Cửa hàng*, *Giá*.

## Pattern áp dụng cho Jiayou (đã đưa vào Master Prompt Final §4.4, §6, §11.7)

1. Hero một lời hứa + "Học thử" + **phản hồi mẫu thật**. 2. Ô tra từ ở trang chủ. 3. Thẻ cấp 4 hoạt động, màu theo nhóm cấp. 4. Học thử không tài khoản. 5. **"Ôn nhanh" 1 chạm + lịch 90 ngày** ở Hôm nay. 6. **Trang "Nguồn & bản quyền học liệu"** công khai, đầy đủ hơn Hanbeego. 7. **Trang tham khảo phát âm** và **cây gia phả chữ Hán**. 8. Nhắc rõ khác biệt: HSK 2–9 miễn phí thật, không cửa hàng/Premium.

## Điều tránh

Số liệu không kiểm chứng · quảng cáo chéo · bảng xếp hạng/"người vừa hoàn thành" lộ người khác · bong bóng nổi · 12 mục ngay đầu · cửa hàng, Premium, khóa cấp sau paywall · trang SEO nhồi chữ.

## Việc còn lại để đóng F-02

- [ ] Tự dùng thử các luồng (học thử, bài đầu, tra từ, ôn) trên điện thoại, đếm số bước vào `friction-log.md`.
- [ ] Duolingo, Pleco, Hanzii, Du Chinese, Skritter: trình duyệt thật + ảnh chụp.
- [ ] Chủ dự án tự quan sát các màn **sau đăng nhập** (bài học, ôn, nói) vì crawl không vào được.
