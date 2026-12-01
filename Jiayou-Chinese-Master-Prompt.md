# JIAYOU CHINESE (加油) — MASTER PROMPT FINAL

> **Phiên bản:** Final 2.0 · **Ngày:** 01/12/2026 · **Ngôn ngữ:** tiếng Việt (giữ tên kỹ thuật tiếng Anh) · **Thay thế:** Final 1.0 và Master Prompt v3.0.
> **Vị trí gốc:** `C:\Users\LENOVO\Desktop\Jiayou-Chinese-Master-Prompt-Final.md`. Task **F-00** (mục 14.3) sao file này vào gốc repo `Desktop\Jiayou Chinese\` thay v3.0.
> **Nguồn hợp nhất:** Master Prompt v3.0 · `mô tả tiếng trung.txt` (chuẩn HSK/GF, blueprint thi) · "tài liệu quan trọng" của chủ dự án (5 lời hứa, Omotenashi, chỉ online, người trẻ 15–30) · ảnh chụp Spage/Baolingo/HiHSK/Hanbeego · 4 video YouTube về phương pháp học (mục 2) · quyết định 01/12/2026 (Đèn lồng, Tiểu Long, chỉ online) · trạng thái repo thật (G1 code-complete).
> **Chủ dự án:** PhongNT, làm một mình, chưa có giáo viên thật hay tester thật, dùng nhiều AI agent để vibecode.

**Bản đồ file.** §0 luật dùng file · §1–3 tầm nhìn, sư phạm, lợi thế · §4 nghiên cứu đối thủ + chạy WaterCrawl · §5 Omotenashi · **§6 đặc tả từng chức năng (sâu)** · §7 nội dung & HSK · §8 AI · §9 kiến trúc · §10 luật code · §11 giao diện · §12 test · **§13 cách vibecode, tiết kiệm token, sửa lỗi** · §14 phase + cổng + prompt khởi động · §15 chủ dự án · Phụ lục.

---

## 0. LUẬT DÙNG FILE

1. File này là **nguồn sự thật duy nhất**. Mâu thuẫn với code/tài liệu cũ/trí nhớ → file này thắng; ghi vào `docs/decision-log.md`; nếu đổi phạm vi thì hỏi chủ dự án.
2. **Một phiên = một task** (Phụ lục A). Không tự mở rộng phạm vi, không "tiện tay" sửa chỗ khác.
3. **Không bịa** số liệu, nguồn, giấy phép, giáo viên, người dùng, điểm, tính năng "AI". Chưa biết → `needs_verification`.
4. **Xong = Definition of Done (13.9)** có bằng chứng, không phải "chạy trên máy tôi".
5. Chọn _đúng với người học_ hơn _nhanh_; _dùng được_ rồi _đẹp_ — nhưng phải đạt cả hai mới gọi là xong.
6. **Làm liên tục, không xin phép việc độc lập.** Chỉ dừng và hỏi khi: cần secret/khóa, bật billing, thao tác production, xóa dữ liệu, đổi phạm vi, cần người thật. Bị chặn → ghi blocker, làm tiếp phần không phụ thuộc.
7. **Cố ý KHÔNG làm:** giả chữ ký/UAT/duyệt (nội dung chưa có người thật duyệt chỉ được `auto-checked`/`owner-reviewed`); dùng mock để báo pass cho thứ chạy thật (mock chỉ để test logic, có nhãn "mô phỏng"); bỏ bằng chứng (mỗi task phải có lệnh + kết quả + ảnh ngắn).
8. **Thứ bậc nguồn (số nhỏ thắng):** (1) quyết định chủ dự án trong `decision-log` → (2) file này → (3) ADR → (4) tài liệu chính thức bên thứ ba đã mở nguồn → (5) code hiện có (bằng chứng hiện trạng, không phải điều đúng) → (6) trí nhớ AI.

---

## 1. TẦM NHÌN & GIÁ TRỊ THẬT

> **Jiayou là người bạn kiên nhẫn giúp người Việt học tiếng Trung từ số 0 đến HSK 9, miễn phí, nói thật về tiến bộ, lấy người học làm trung tâm tuyệt đối.**

加油 (jiāyóu): "thêm dầu" = "cố lên".

### 1.1 Năm lời hứa (mỗi tính năng phục vụ ≥ 1; không thì không làm)

| #   | Lời hứa                   | Nghĩa trong sản phẩm                                                                                                                                      |
| --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L1  | **Thật**                  | Không điểm giả, "AI" giả, hứa "HSK X sau Y ngày". Mọi số có nhãn nguồn: _Đo được / Tự đánh giá / AI nhận xét / Chưa đủ dữ liệu_.                          |
| L2  | **Miễn phí thật**         | Không paywall, tim/năng lượng, nút "PRO" nhử. Chi phí trong ngân sách 0đ (8.6).                                                                           |
| L3  | **Chỉ online, luôn mượt** | Cần mạng để học; tối ưu nhanh, ổn định. Không offline-first, không tải khóa học về. AI là phần thêm: tắt AI vẫn học đủ lõi.                               |
| L4  | **Hiểu người Việt**       | Hán–Việt, so sánh tiếng Việt, cảnh báo lỗi người Việt hay mắc, giải thích tiếng Việt tự nhiên.                                                            |
| L5  | **Tận tâm (Omotenashi)**  | Đoán nhu cầu trước; không ngõ cụt; lỗi cũng xin lỗi kèm đường ra; phục vụ như người lính sẵn sàng vì nhiệm vụ — không bao giờ làm người học thấy mình dở. |

_"Chỉ online" không cấm_ **tải file do người dùng tự tạo ra** (phiếu luyện viết PDF, xuất thẻ Anki của chính họ, xuất dữ liệu cá nhân): đó là tiện ích, không phải học offline.

### 1.2 Đo gì / không đo gì

**Đo (ẩn danh, tắt được):** làm được điều mới sau 7/30/90 ngày (bài kiểm hệ thống chấm xác định); thời gian tới "khoảnh khắc ồ" đầu (đọc được câu Hán đầu ≤ 90 s, không tài khoản); bắt đầu/hoàn thành bài đầu; D7/D30; hoàn thành phiên ôn; nhớ sau 7 ngày; thẻ tới hạn hoàn thành; lỗi nội dung/1.000 lượt; thời gian tìm đúng bài. Ghi mẫu, kỳ đo, nguồn, giới hạn; ngưỡng chốt sau baseline.
**Không đo/phô trương:** "người đã học", "giờ học", "% đỗ" chưa có thật; streak như cây roi; "điểm HSK dự đoán" chưa hiệu chuẩn.

### 1.3 Bảy điều không bao giờ làm

Hứa kết quả · nói có chuyên gia duyệt khi chưa có · hiển thị điểm phát âm không đo được · dark pattern (đếm ngược giả, tội lỗi khi nghỉ, giấu nút từ chối) · bán/chia sẻ dữ liệu học, đưa thông tin cá nhân vào prompt AI · sao chép nội dung/hình/âm thanh của đối thủ hay sách có bản quyền · công bố tính năng chưa chạy.

### 1.4 Ba câu hỏi & hai lăng kính

**Ba câu:** (1) người học có 10 phút trên xe buýt làm được gì hơn? (2) nó có nói thật về cái biết/không biết? (3) AI/nhà cung cấp hỏng thì vẫn đi tiếp được?
**🏔️ Đỉnh núi:** 0→HSK9 có đứt đoạn? mỗi kỹ năng có đường học + đo riêng? có tính năng thừa/trùng/mâu thuẫn? scale thành hệ sinh thái nhiều ngôn ngữ có chừa đường?
**🍃 Từng chiếc lá:** bấm đúp nút ghi âm? mất mạng giữa bài? 不 biến điệu? `lüè`? mic bị từ chối trên iOS? chữ tràn thẻ? bàn phím ảo che nút nộp? — mỗi tính năng có: luồng chính · ≥ 5 ca biên · lỗi · mất mạng · AI-off · rỗng · tải · a11y · hiệu năng · test.

---

## 2. SƯ PHẠM: CÁC NGUYÊN LÝ HỌC (từ 4 video + chuẩn HSK) → ĐI THẲNG VÀO SẢN PHẨM

> Nguồn: ghi chú 4 video YouTube chủ dự án cung cấp 01/12/2026 (ý kiến cá nhân của người làm video, **không phải bằng chứng khoa học**; không trích số như "HSK6 sau 1 năm 2 tháng", "1.000 từ/tháng", "98% đỗ" — đó là ước tính hoặc quảng cáo). Chỉ lấy _nguyên lý_, và mỗi nguyên lý phải được kiểm bằng số đo thật của Jiayou (1.2).

| #   | Nguyên lý (đồng thuận giữa các video)                                                                                                                                       | Biến thành tính năng                                                                                                                                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | **Mục tiêu trước, lộ trình sau.** Mục tiêu quyết định phân bổ thời gian (giao tiếp → nghe+nói+phát âm; thi → nghe+đọc+viết, vẫn cần nói)                                    | Onboarding 1 câu mục tiêu; Planner chia thời gian theo kỹ năng (PLAN-03); mục tiêu nhỏ nối tiếp, đổi được                                                                                                            |
| P2  | **Một giáo trình làm xương sống; HSK làm bản đồ** cho cả người học giao tiếp lẫn thi. Không tự vẽ lộ trình khi chưa có nền; AI ≠ giáo trình                                 | Lộ trình cố định theo HSK 3.0 (không do AI sinh); AI chỉ hỗ trợ bên ngoài. Khi nhập bộ sách (Giáo trình chuẩn HSK, Hán ngữ, Boya) chỉ **tham chiếu mapping bài↔outcome**, không chép nội dung sách                   |
| P3  | **Phát âm/Pinyin đúng ngay từ đầu, cấm "âm bồi"**; hiểu _cơ chế tạo âm_ (vị trí lưỡi, bật hơi), không bắt chước máy móc; dành 1–4 tuần xây nền; thanh 1/4 người Việt dễ sai | PRN-01…: bài khẩu hình/vị trí lưỡi (hình minh họa gốc), tuyệt đối **không dạy "đọc bồi bằng tiếng Việt"** (chỉ dùng so sánh có cảnh báo khác biệt); sổ "âm tôi hay nhầm"; luyện đơn âm tiết→2→3→câu→đoạn; ghi âm A/B |
| P4  | **Pinyin + chữ Hán song song ngay từ đầu**; học qua bộ thủ/cấu tạo (氵=nước), **không cần thuộc 214 bộ ngay**; ~30 bộ thông dụng trước                                      | HAN: mọi từ có chữ Hán ngay bài đầu; "họ hàng bộ thủ" khi gặp chữ mới; lộ trình 30 bộ đầu                                                                                                                            |
| P5  | **Viết tay 10–15 phút/ngày + gõ máy** (thi trên máy tính)                                                                                                                   | HAN-04 viết tay có chấm nét; **HAN-06 luyện gõ Pinyin→Hán**; phiếu luyện viết **tải về PDF** (HAN-05); hai loại bằng chứng tách nhau                                                                                 |
| P6  | **Học từ trong cụm/câu/hội thoại**, ôn cách quãng; ngữ cảnh giúp phân biệt từ đồng âm                                                                                       | VOC: thẻ luôn kèm câu ví dụ + collocation/chunk; ôn bằng FSRS; học qua hội thoại (LES)                                                                                                                               |
| P7  | **Học đến đâu DÙNG đến đó, nói ngay từ HSK 1**; không "đợi biết nhiều rồi mới nói"; không đợi gần thi mới luyện nghe nói                                                    | Mỗi bài kết bằng _nhiệm vụ dùng_ (nói/viết 1–2 câu); chế độ Phản xạ/Shadowing từ bài 1; Planner luôn có phần output ≥ 30%                                                                                            |
| P8  | **Không học lệch kỹ năng** (đọc giỏi, nghe-nói yếu)                                                                                                                         | Hồ sơ năng lực theo 4 kỹ năng, cảnh báo nhẹ nhàng khi lệch; Planner cân đối                                                                                                                                          |
| P9  | **Vòng lặp: INPUT → OUTPUT → phát hiện lỗ hổng → tra → flashcard → REVIEW → dùng lại** (video 4)                                                                            | **"Vòng Jiayou"** là xương sống UX: nghe/đọc → nói/viết → "chỗ vướng" được **bắt tự động** (từ tra, câu sai, từ chưa nói được) → _một chạm_ vào thẻ → ôn → dùng lại trong bài/nhiệm vụ mới (VOC-07)                  |
| P10 | **Immersion 20–30 phút/ngày** nội dung thật ("tắm ngôn ngữ"): hoạt hình/sitcom → thực tế → podcast/tài liệu/báo theo cấp                                                    | Khám phá: gợi ý nội dung theo cấp qua Resource Hub (nhúng/liên kết hợp pháp) + hoạt động nội bộ đi kèm; hẹn "20 phút tắm ngôn ngữ" trong Planner                                                                     |
| P11 | **Shadowing** (nghe → bắt chước ngữ điệu, nhịp, nhấn) và **tự diễn đạt sau khi nghe/xem** (nói trước gương, ghi âm)                                                         | SPK: Shadowing + "Kể lại 3 câu" sau mỗi bài nghe/video; ghi âm riêng tư                                                                                                                                              |
| P12 | **Buổi học tập trung mỗi ngày, microlearning 10–15 phút**, có lịch nói cố định (vd. 30 phút/tuần với người thật)                                                            | Phiên 5–15 phút; nhắc "lịch nói tuần" (tùy chọn) + gợi ý tìm bạn luyện (cộng đồng P6) — người thật tốt hơn AI cho giao tiếp thật; AI là đối tác khi chưa có người                                                    |
| P13 | **Thi → làm đề đúng cấp sau khi xong giáo trình, cày đề**                                                                                                                   | Trung tâm thi (6.18): sau khi xong cấp → gợi ý đề đúng cấp; phân tích lỗi theo kỹ năng                                                                                                                               |
| P14 | **Mở rộng từ vựng theo mục tiêu cá nhân** (IT, xưởng, XNK, phim ảnh) sau nền HSK                                                                                            | Gói chủ đề ngành (Phase 6); thẻ tự thêm; lọc theo chủ đề                                                                                                                                                             |
| P15 | Đừng hoảng vì HSK 3.0; kiến thức HSK 2.0 không lãng phí                                                                                                                     | Hiển thị mapping 2.0↔3.0 _khi đã xác minh_; người học cũ bỏ qua mục đã biết                                                                                                                                          |

---

## 3. NGƯỜI HỌC & LỢI THẾ

**Ưu tiên số 1: người trẻ 15–30 tuổi**, điện thoại là chính; người 40–50 vẫn dùng dễ. Các nhóm khác phục vụ bằng chế độ/lộ trình/giọng điệu: người đi làm (5 phút, ngữ cảnh công việc, không ép streak) · du học/thi (HSK 4–6+, viết, nghe giảng) · ưu tiên nói (không chấm nghiêm khắc) · lớn tuổi/học chậm (chữ 150%, tương phản cao) · gốc Hoa (nghe được, đọc chưa) · trẻ em (Phase 5, sau R-04).
**Mục tiêu (1 câu, bỏ qua được, đổi được):** giao tiếp · thi chứng chỉ · du học · công việc · học đều/tìm hiểu · "Chưa biết, cứ thử".
**5 ca nghiệm thu:** (1) người mới 10 phút/ngày, Android phổ thông; (2) sinh viên cận thi; (3) người đi làm cần email/họp; (4) người lớn tuổi phóng 150% chỉ dùng bàn phím; (5) người sợ nói sai.

| Lợi thế                                           | Chứng minh                                                           |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| M1 Cầu nối Hán–Việt                               | mỗi chữ/từ có âm Hán Việt + "họ hàng" (學→học) + cảnh báo từ giả bạn |
| M2 Chữ tượng hình sống động + mnemonic tiếng Việt | 人 日 月 山 "biến hình"; chuyện 1–2 câu; bản tĩnh                    |
| M3 Nói thật về tiến bộ                            | "Bạn đã làm được gì" có nhãn nguồn; không số ảo                      |
| M4 Luôn học được dù AI hỏng                       | AI nhiều tầng + kiểm thử AI-off mỗi phase                            |
| M5 Omotenashi + Tiểu Long                         | quy tắc §5                                                           |
| M6 Vòng Jiayou (P9)                               | một chạm từ "chỗ vướng" → thẻ → dùng lại                             |
| M7 Miễn phí không điều kiện, minh bạch chi phí    | trang "Jiayou vận hành thế nào"                                      |

_Không phải lợi thế:_ số từ nhiều, giao diện đẹp (cần nhưng ai cũng đẹp), "AI thông minh", gamification.

---

## 4. NGHIÊN CỨU ĐỐI THỦ

### 4.1 Luật

**Chỉ học** cách thiết kế luồng, bố cục, số bước, cách tạo động lực. **Cấm** sao chép từ vựng, câu, audio, hình, kịch bản, văn bản, tên bộ thẻ; không đưa dữ liệu crawl của họ vào repo/DB/prompt. Con số trên trang đối thủ (học viên, thẻ, % đỗ) **không được trích làm dữ kiện**. Mỗi nhận định ghi nguồn: _ảnh chụp chủ dự án 01/12/2026_ / _tự dùng thử (thiết bị, ngày)_ / _trang hãng mô tả_; chưa tự dùng thử = `needs_verification`.

### 4.2 Trạng thái nghiên cứu (nói thật)

- ✅ 01/12/2026: **WaterCrawl đã chạy thật** (self-host Docker, bản clone `C:\Users\LENOVO\tools\watercrawl`, ngoài repo) và crawl cấu trúc trang công khai của **Baolingo** (render JS được), **Hanbeego**, **HiHSK**, **HelloChinese** (mỗi site 4 trang, sau khi đọc `robots.txt`). Chỉ trích cấu trúc; dữ liệu thô đã xóa. Kết quả → `docs/research/competitors.md`.
- ✅ Spage: chỉ ảnh chụp + một lần đọc trang chủ; **không crawl** vì `robots.txt` ghi `ai-train=no`.
- ✅ Ảnh chụp của chủ dự án (bảng 4.3).
- ❌ Chưa **tự dùng thử trên thiết bị** (số bước thật = `needs_verification`); Duolingo, Pleco, Hanzii, Du Chinese, Skritter chưa xem; trang sau đăng nhập (bài học, ôn, nói) không crawl được. → task **F-02** còn mở một phần (4.5).

### 4.3 Quan sát từ ảnh → pattern

| Sản phẩm                                    | Quan sát                                                                                                                                                                                                                                                | Học                                                                                                                          | Tránh                                                                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Spage (nền sáng)                            | thanh bên nhóm rõ; hero 1 câu hứa + "Học thử ngay" (5 phút, không tài khoản); thẻ mẫu hiện phản hồi chấm từng câu; từ vựng theo chủ đề dạng lưới thẻ biểu tượng                                                                                         | học thử trước đăng nhập; **cho xem phản hồi mẫu ngay trang đầu**; lưới chủ đề dễ quét                                        | số "người đã học" khó kiểm; điều hướng quá nhiều mục                                                                        |
| Baolingo (nền tối)                          | thanh bên đủ kỹ năng; "Bộ thẻ của tôi" có trạng thái rỗng + CTA; bộ thẻ theo HSK 3.0 màu riêng từng cấp; chat nổi; nút PRO; banner tải app                                                                                                              | **màu nhận diện từng cấp**; rỗng có hành động; Nghe chép + Shadowing riêng                                                   | nhiều khối cạnh tranh; chat nổi; PRO nhử                                                                                    |
| HiHSK (nền tối)                             | hero + thẻ từ mẫu 你好 có nút Nghe; lưới 12 mục; thẻ cấp chia 4 hoạt động (Từ vựng · Hội thoại · Đọc hiểu · Bài tập); video hướng dẫn                                                                                                                   | **thẻ cấp 4 hoạt động**; thẻ từ mẫu ở hero                                                                                   | "98% đỗ", "50.000+" vô căn cứ; 12 mục ngay đầu                                                                              |
| Hanbeego (nền sáng)                         | dashboard streak, **ô tra từ ngay trang chủ**, bài đề xuất, thử thách ngày, xếp hạng, khối đối tác; **trang "Bản quyền nội dung"** công khai (mục Học liệu/Công nghệ/Hình minh họa/Phát âm/Báo lỗi); trang giá: "mở khóa HSK 2–9, AI Tutor" trả một lần | tra từ ở trang chủ; nhiệm vụ ngày nhỏ; **trang ghi công nguồn minh bạch** (khớp M7)                                          | trang quá dày; quảng cáo đối tác; lộ tên người xếp hạng; **khóa HSK 2–9 sau paywall** (điểm Jiayou miễn phí thật khác biệt) |
| Baolingo — trang sau đăng nhập (WaterCrawl) | "Chào mừng trở lại" → Ôn tập nhanh → lịch **90 ngày gần nhất** → Mốc thưởng → Bảng xếp hạng; trang Nhiệm vụ hàng ngày; có Cửa hàng; trang giá Miễn phí/Premium                                                                                          | "Ôn tập nhanh" ngay trang chủ; lịch heatmap 90 ngày; nhiệm vụ ngày riêng                                                     | cửa hàng + Premium; xếp hạng + "Người vừa hoàn thành" (lộ người khác)                                                       |
| HiHSK — trang con (WaterCrawl)              | trang **Bảng phát âm** (hướng dẫn tra cứu + ký hiệu 4 thanh); trang **Cây gia phả chữ Hán** (tách bộ nghĩa và gốc âm) + FAQ; trang **Đọc truyện thành ngữ** (bài dài + FAQ)                                                                             | **trang tham khảo phát âm riêng**; **"cây gia phả" bộ nghĩa/gốc âm** giúp nhớ chữ (khớp M2, P4); mỗi trang kết bằng FAQ ngắn | trang SEO nhồi chữ; bài dài không phân cấp                                                                                  |
| HelloChinese (WaterCrawl)                   | trang chủ một cột + Privacy/Terms/Contact; điều khoản nêu gói trả phí                                                                                                                                                                                   | trang pháp lý ngắn, rõ mục                                                                                                   | không có học thử trên web                                                                                                   |

### 4.4 Tám nguyên lý áp dụng

1. Một lời hứa + một nút "Học thử" + một phản hồi mẫu thật. 2. Học thử không tài khoản; mời tài khoản _sau_ thành quả đầu. 3. Tra từ ở mọi nơi + ô tra ở Hôm nay; lưu thẻ ≤ 2 chạm. 4. "Hôm nay" = tiếp tục + ôn đến hạn + 1 gợi ý, ≤ 3 nhiệm vụ, có lý do ngắn. 5. Lưới cấp có màu riêng + thẻ 4 hoạt động + trạng thái thật (chưa có/thử nghiệm/đã duyệt). 6. Nghe chép và Shadowing tách luồng. 7. Rỗng luôn có hành động; không chat nổi/popup. 8. Tiến bộ có chứng cứ thay số ảo. 9. **Ôn tập nhanh 1 chạm ngay trang chủ** + lịch 90 ngày (không nhắc ngày bỏ lỡ). 10. **Trang "Nguồn & bản quyền học liệu"** công khai (nguồn, giấy phép, ai duyệt, cách báo lỗi) — Jiayou làm _đầy đủ hơn_ Hanbeego. 11. **Trang tham khảo phát âm** (bảng + 4 thanh) và **"cây gia phả" chữ Hán** (bộ nghĩa/gốc âm) làm lối vào học tự do. 12. **Điểm khác biệt có thể nói thẳng:** HSK 2–9 _không_ sau paywall; không cửa hàng, không Premium.

### 4.5 Task F-02 — cách đã chạy WaterCrawl & lưu ý khi chạy lại

**Đã làm 01/12/2026 (ghi để lặp lại):** Windows, Docker Desktop. Hai lỗi phải xử lý ở bản clone: (1) image `minio/minio` đã bị gỡ khỏi Docker Hub/quay.io → trong `docker/docker-compose.yml` đổi sang `bitnamilegacy/minio:2024.11.7` (volume `minio-data:/bitnami/minio/data`, bỏ `command`); (2) Git Windows đổi script sang CRLF làm nginx lỗi `set: illegal option` → `sed -i 's/\r$//'` các file `.sh/.conf/.template` rồi `docker compose restart nginx`. Tạo user + `TeamAPIKey` cục bộ bằng `manage.py shell`, gọi `POST /api/v1/core/crawl-requests/` (header `X-API-KEY`; `spider_options.max_depth/page_limit`, `page_options.wait_time/only_main_content/include_links`). Sau khi xong: xóa dữ liệu thô, `docker compose stop`. Key/mật khẩu chỉ là của bản thử cục bộ, không ghi vào tài liệu.

**Runbook chuẩn (để lặp lại hoặc mở rộng):**
WaterCrawl (`github.com/watercrawl/watercrawl`; Python/Django/Scrapy/Celery; self-host Docker; giấy phép "WaterCrawl License = MIT + vài hạn chế" → **đọc LICENSE trước khi dùng**, ghi vào `docs/licenses.md`).

1. **Cách ly:** clone **ngoài** repo Jiayou (vd. `C:\Users\LENOVO\tools\watercrawl`), không thêm vào dependency của Jiayou, không đụng repo/tài khoản Compass/EnVi. Cần Docker Desktop đang chạy. Lệnh: `git clone https://github.com/watercrawl/watercrawl.git` → `cd watercrawl/docker` → `copy .env.example .env` → `docker compose up -d` → mở `http://localhost` (chạy `localhost` thì không cần sửa MinIO; nếu dùng domain/IP khác phải sửa `MINIO_EXTERNAL_ENDPOINT`, `MINIO_BROWSER_REDIRECT_URL`, `MINIO_SERVER_URL`). **Không** mở cổng ra ngoài Internet; đừng commit `.env`.
2. **Phạm vi crawl:** chỉ trang công khai, độ sâu thấp (≤ 2), tốc độ chậm, **tôn trọng `robots.txt` và điều khoản**; trang SPA (Baolingo…) có thể cần render JS — nếu công cụ không lấy được thì dùng trình duyệt thật + ảnh chụp, **không vượt rào đăng nhập/tường phí**.
3. **Chỉ lưu:** cấu trúc điều hướng (sitemap rút gọn), cây heading, danh sách thành phần trang (CTA, thẻ, khối), ảnh chụp bố cục, số bước của từng luồng. **Không lưu** từ vựng, câu, audio, bài, ảnh học liệu. Lưu vào `docs/research/<tên-app>.md` + `docs/research/shots/` (ảnh chụp chỉ để tham khảo nội bộ, không đưa vào bản phát hành).
4. Mỗi app × mỗi luồng (học thử, bài đầu, tra từ, ôn, nói, thi, đăng ký): ghi _thiết bị, ngày, cách thu, số bước, bước thừa/thiếu, phản hồi nhanh-rõ-thật?, thất bại thì sao?, dark pattern?, Jiayou làm ít hơn nhưng tốt hơn thế nào_.
5. Đầu ra: `docs/research/competitors.md` (bảng so sánh) + cập nhật `friction-log.md`. Xong khi mỗi app trong danh sách (Baolingo, Hanbeego, HiHSK, HelloChinese, Duolingo, Spage, Pleco, Hanzii, Du Chinese, Skritter) có ≥ 1 luồng được ghi nguồn thật. Nếu Docker/WaterCrawl không chạy được → ghi lý do và dùng trình duyệt + ảnh chụp.

---

## 5. THIẾT KẾ CẢM XÚC & TẬN TÂM (OMOTENASHI)

**Nguyên tắc:** _Nhớ_ (về đúng chỗ dừng) · _Đoán_ (gợi ý việc kế, luôn có lối thoát) · _Khiêm nhường_ (lỗi là của hệ thống: một câu xin lỗi + đường đi tiếp) · _Không làm phiền_ (thông báo ít, đúng giờ chọn) · _Chăm chút nhỏ nhất_ (1px, đường cong chuyển động, một từ).

**Màn tên gọi:** "Tớ nên gọi cậu là gì nhỉ?" — 1–24 ký tự Unicode, escape khi hiển thị, từ chối chuỗi chỉ ký tự điều khiển; xưng hô mặc định **Tớ–Cậu** (_Mình–Bạn, Em–Anh/Chị, Tôi–Bạn, Tự nhiên_); có Bỏ qua. Lời chào mẫu: **"Chào Mutsugi! Tớ chúc cậu thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!"** (biến thể theo thời điểm, chọn xác định theo ngày, ở `content/copy/greetings.vi.json`).

**Giọng điệu:** ấm, trong sáng, câu ngắn. Khen cụ thể ("Cậu nhận ra thanh 3 đúng 4/5 lần"). Sai → "Gần đúng rồi! Thanh này nghe cao hơn một chút." Lỗi hệ thống → "Xin lỗi cậu, phần này đang trục trặc. Cậu có thể [ôn bài đã học] trong lúc tớ sửa." Mọi chuỗi trong i18n.

**Khoảnh khắc đáng nhớ:** bài đầu chữ **人** biến hình (âm _rén_, Hán–Việt _nhân_) · "Một phút văn hóa" sau mỗi bài · mốc 100 chữ/500 từ chúc mừng khiêm tốn + tục ngữ · quay lại sau nghỉ "Mình ôn nhẹ 5 thẻ trước nhé?" (không nhắc ngày bỏ lỡ) · ngày lễ (ngày đã kiểm chứng).

**Streak:** số ngày có học, có ngày nghỉ được phép (1–2/tuần); mất streak lặng lẽ bắt đầu lại + "Chuỗi dài nhất"; ≤ 3 nhiệm vụ ngày, đều là học thật; thưởng cosmetic; không xếp hạng công khai mặc định. XP/streak mô tả thói quen, **không** là bằng chứng năng lực.

**Tiểu Long 小龙** (nhân vật gốc, rồng con son cam, bụng vàng, cầm cọ; SVG tự vẽ 01/12/2026, chưa qua họa sĩ): 8 trạng thái `idle, happy, cheer, think, oops, sleep, wave, focus`; API ở `packages/ui/mascot`. Xuất hiện ở khoảnh khắc có ý nghĩa; không che nội dung; có bản tĩnh khi giảm chuyển động; `oops` = ngộ nghĩnh, không chê bai; không giống nhân vật có bản quyền.

**Checklist omotenashi trước phát hành:** ☐ "Tiếp tục" đúng chỗ dừng ☐ không ngõ cụt ☐ không từ làm người học thấy dở ☐ không bắt đăng ký trước khi thấy giá trị ☐ hoạt ảnh tắt được ☐ thông báo tuân giờ yên tĩnh ☐ báo lỗi nội dung từ mọi thẻ.

---

## 6. ĐẶC TẢ CHỨC NĂNG (mỗi mục: Job → Lõi → Tối ưu → Biên/lỗi → AI-off → Đo → Test)

**Nguyên tắc chung:** làm _lõi_ trước (đủ dùng, đúng, có fallback) rồi _tối ưu_. Một lesson engine, một audio player, một lớp tra từ, một attempt model, một bộ UI dùng chung. Chữ hiển thị: Hán (to) → pinyin → Việt → Hán–Việt → ví dụ; bật/tắt từng lớp.

### 6.0 Bản đồ & vòng Jiayou

```
Hôm nay ─ Học ─ Ôn ─ Luyện (Chữ/Phát âm/Nói) ─ Khám phá (Đọc/Nghe/Video/Tài nguyên) ─ Tôi
          └──── Tra từ & Từ điển: chạm chữ nào cũng tra được; ô tra ở Hôm nay ────┘
VÒNG JIAYOU: INPUT(nghe/đọc) → OUTPUT(nói/viết) → "CHỖ VƯỚNG" tự bắt → 1 chạm vào thẻ → ÔN(FSRS) → DÙNG LẠI trong bài/nhiệm vụ mới
```

"Chỗ vướng" được bắt từ: từ vừa tra, câu trả lời sai, từ không nói/viết được trong nhiệm vụ, từ đánh dấu ở bài đọc/video. Hiển thị nhẹ ("Thêm 3 chỗ vướng vào thẻ ôn?") — người học chọn, không tự nhồi.

### 6.1 VOC — Từ vựng (đặc tả sâu)

**Job:** biết nghĩa + cách dùng + cách nghe/nói/viết của một từ, nhớ lâu, dùng được trong câu mới.

**A. Mô hình dữ liệu (`LexemeSense`, mỗi _nghĩa_ một bản ghi, không gộp theo chữ):** `senseId, headword(Giản), headwordTrad?, pinyin(dấu), pinyinNumeric, audioNormal, audioSlow?, posTag, measureWord?, meaningVi, meaningVi_short, hanViet?, hanVietNote, falseFriendWarning?, register(trang trọng/khẩu ngữ), level(registry+cấp), topics[], collocations[] (cụm cố định), chunks[] (khuôn câu), examples[3] (hán, pinyin, việt, audio, độ khó, nguồn/license), images[]? (nguồn, license, alt), mnemonicVi?, radicals/components, strokeRef?, relatedWords[] (đồng nghĩa/trái nghĩa/dễ nhầm), source, license, status(7.5), version`.
**B. Thẻ từ (màn xem một từ) — bố cục:** Hán lớn + nút 🔊 thường/chậm + pinyin · **ảnh** (nếu có) · nghĩa Việt ngắn (+ mở rộng) · Hán–Việt + họ hàng · loại từ/lượng từ · **Collocation & chunk** (3–6 cụm hay gặp, có nghe) · **3 câu ví dụ** từ dễ→khó (nghe được, bật/tắt pinyin/Việt, chạm từ trong câu để tra) · "Dễ nhầm với…" · mnemonic/bộ thủ + nút "xem nét/luyện viết" · nút **Nghe thêm ngữ cảnh thật** (link-out YouGlish/Forvo, 6.1.E) · nút Lưu vào bộ thẻ · nút Báo lỗi.
**C. Ảnh:** chỉ cho từ cụ thể (danh từ, hành động); từ trừu tượng dùng icon cảnh/không ảnh — **ảnh là phụ, thiếu thì thẻ vẫn đủ**. Nguồn hợp lệ: (1) minh họa gốc phong cách Tiểu Long; (2) ảnh CC0/miền công cộng (Wikimedia Commons, Openverse — lọc theo license; ghi tác giả + license); (3) ảnh AI tạo có giấy phép rõ. **Không** lấy ảnh từ app/sách đối thủ hay Google Images. WebP ≤ 30 KB, kích thước cố định (không layout shift), lazy-load, `alt` tiếng Việt có nghĩa; có tùy chọn "Ẩn ảnh" (tiết kiệm dữ liệu).
**D. Âm thanh:** giọng người thật khi có; trước đó TTS gắn nhãn **"Giọng máy"** (kiểm điều khoản); thiếu audio → hiện "Chưa có âm thanh" + vẫn học được; âm thiết bị (speechSynthesis) chỉ là lựa chọn bổ sung, có nhãn. Tốc độ 0.75/1/1.25 (không đổi cao độ nếu hỗ trợ). Không tự phát khi vào trang.
**E. Nghe collocation/ngữ cảnh thật (YouGlish & tương tự):** Jiayou **không tải/rehost** clip. Cách làm: (1) nút "Nghe thêm ngữ cảnh" mở **YouGlish** theo từ/cụm (dạng `https://youglish.com/pronounce/<từ>/chinese` — _cần xác minh đường dẫn, độ phủ tiếng Trung, điều khoản_), mở tab mới hoặc nhúng widget chính thức **theo click** nếu điều khoản cho phép; (2) Forvo (link tìm kiếm) cho phát âm người bản xứ; (3) nếu chỉ kiểm được link tìm kiếm thì gắn nhãn **"Tìm thêm ví dụ"**, không khẳng định có clip cụ thể; (4) kiểm link định kỳ (`ok/redirect/stale/broken`); (5) luôn có **phương án nội bộ tương đương** (3 câu ví dụ có audio) để học khi link ngoài hỏng; (6) trong bài tập nghe, chỉ giữ link-out ở _sau_ khi làm xong (không lộ đáp án).
**F. Flashcard kiểu Anki — các loại thẻ (card templates):** (1) **Nhận mặt chữ** Hán→nghĩa; (2) **Nghe→nghĩa** (audio trước); (3) **Gợi nhớ chủ động** nghĩa Việt→nhớ Hán/pinyin (gõ pinyin hoặc chọn); (4) **Cloze** điền từ vào câu ví dụ (ẩn từ khóa, hiện nghĩa câu); (5) **Collocation** ghép cụm / điền vế còn lại; (6) **Nói to** (nhìn nghĩa+ảnh → nói → xem đáp án → tự chấm hoặc so playback); (7) **Viết** (từ trí nhớ, 6.4). Mỗi thẻ: mặt trước/sau cấu hình được; **thử nhớ trước khi lật**; 4 nút **Quên/Khó/Nhớ/Dễ** (có tooltip giải thích); phím tắt 1–4/Space; hoàn tác lượt vừa chấm; "chôn thẻ anh em" (không ôn 2 thẻ cùng từ liền nhau); thẻ _mới_ giới hạn/ngày (mặc định 10–15, chỉnh được); trần ôn/ngày, giải thích khi backlog tăng ("Tớ chia nhỏ giúp cậu"); chế độ "ôn nhanh 5 thẻ".
**G. SRS:** `ts-fsrs` (đã ghim 5.2.0, ADR-001); lưu bất biến mỗi lượt: `reviewId, cardId, timestamp, rating, reviewMode, algorithmVersion`; nộp lại 1 lượt chỉ cập nhật 1 lần (idempotency); lịch tính lại theo thứ tự ổn định; hai thiết bị cùng thẻ → hợp nhất theo thời điểm sự kiện, giải thích xung đột. Tách bằng chứng _nhận diện / nghe / sản sinh_. Cùng một nghĩa không nhân bản thẻ khi lưu từ nhiều bài.
**H. Bộ thẻ & quản lý:** bộ có sẵn theo cấp/chủ đề (HSK 1…, giao tiếp, công việc, du học…) · bộ cá nhân · thêm thủ công (Hán/pinyin tự gợi ý + nghĩa + câu) · "Thêm từ chỗ vướng" 1 chạm · lọc cấp/chủ đề/trạng thái (mới, đang học, thuộc, khó) · tạm ngưng/bỏ khỏi ôn · sắp xếp lại · tìm trong bộ thẻ.
**I. Nhập/xuất (tận dụng Anki, miễn phí, không khóa người dùng):** **Xuất** bộ thẻ của chính người dùng ra `.csv/.tsv` (UTF-8, cột: Hán, pinyin, nghĩa, Hán–Việt, ví dụ, ghi chú, tag) để nhập vào Anki; tùy chọn `.apkg` kèm audio **chỉ khi** quyền audio/hình cho phép phân phối (nếu không: xuất không kèm media + link). Dữ liệu nguồn CC-CEDICT/Tatoeba giữ **ghi công + share-alike**. **Nhập** CSV của người dùng (dry-run, xem trước, giới hạn kích thước, validate Zod, từ chối nội dung độc hại). Có nút "Tải phiếu từ vựng PDF" (từ + pinyin + trống để tự kiểm tra) tạo ở client.
**J. Tối ưu (sau lõi):** "cụm liên quan" gợi ý; giải thích lỗi giữa cặp gần nghĩa; đề xuất thẻ _sản sinh_ khi đã nhận diện đủ; học theo **chủ đề/tình huống**; "từ hôm nay" 5 từ gắn với bài; so sánh 7 ngày nhớ; A/B bộ thẻ chỉ với dữ liệu học đã đồng thuận, không kết luận từ vài click.
**Biên/lỗi:** chữ đa âm, pinyin số/dấu/`ü`/`lüè`, Hán–Việt không hiện như định nghĩa, từ nhiều nghĩa, thiếu audio/ảnh, link ngoài hỏng, backlog lớn, hai máy ôn cùng thẻ, đổi múi giờ, thẻ bị sửa revision giữa chừng (giữ lịch sử).
**AI-off:** toàn bộ VOC chạy L0/L1 (dữ liệu dựng sẵn + FSRS). AI chỉ _tùy chọn_: gợi ý câu ví dụ mới (nháp, nhãn "AI nháp", không tự phát hành).
**Đo:** thẻ tới hạn hoàn thành; nhớ sau 7 ngày; dùng lại đúng trong câu mới; tỉ lệ lưu từ chỗ vướng. **Test:** FSRS golden, idempotency, đa âm/pinyin, import/export round-trip, axe + bàn phím + 4 nút, ảnh thiếu/audio thiếu.

### 6.2 PLAN — Onboarding, xếp lớp, Planner

**Onboarding (≤ 5 màn, mọi màn Bỏ qua):** Tên gọi → Mục tiêu (P1) → Trình độ ("từ số 0" mặc định / đã học) → Thời gian/ngày (10/15/30/45/60/90/120/180 phút, tùy chỉnh theo ngày; khai báo tới 720 phút để lập kế hoạch sâu — _không tự nhồi thêm thẻ vì thời gian lớn_) → Bắt đầu. Hỏi sau (đúng lúc): kỹ năng ưu tiên, Giản/Phồn, ngày thi/địa điểm/format, giọng, múi giờ, giờ nhắc. Micro hỏi ngay trước khi cần.
**Xếp lớp (tùy chọn):** bài ngắn nghe/đọc/từ-ngữ pháp/chữ + nói/viết tự đánh giá; thích ứng bằng **luật minh bạch** (không gọi CAT/hiệu chuẩn); trả **khoảng năng lực + độ tin cậy + kỹ năng chưa đo**; câu đã thấy dùng bộ khác; "bắt đầu từ Nhập môn/bỏ qua/thử lại" luôn có. Tránh nhãn "trình độ HSK của bạn" nếu chưa đủ chứng cứ.
**Planner (hàm thuần, clock+timezone truyền vào, có `policyVersion`):** input = mục tiêu, ngày thi, năng lực theo kỹ năng, prerequisites, catalog đã phát hành, tiến độ, hàng đợi ôn, giờ học từng ngày; output = `essentialBlocks, optionalBlocks, estimatedMinutes, explainer(lý do ngắn), unmetNeeds, nextReview` + đề xuất khi bất khả thi. Thứ tự: ôn đến hạn (có trần) → kỹ năng yếu/phần thi cận ngày → bài mới đủ điều kiện → 1 đầu ra (nói/viết) → kiểm ngắn. **Luôn có output ≥ 30% (P7) và phần "tắm ngôn ngữ" 20 phút tùy chọn (P10).** Mẫu: 10′ = 2 ôn + 4 nghe/đọc/mẫu mới + 3 áp dụng + 1 tự kiểm; 30′ luyện thi = 5 ôn lỗi + 10 lỗ hổng + 12 dạng đề + 3 xem lỗi; 180′ = 3 ca có nghỉ (nghe+ghi chú / đọc+viết / thảo luận). Bỏ buổi → lập lại từ hôm nay, giữ học liệu đã học, giới hạn ôn dồn, không hứa đỗ; cận thi thiếu giờ → nhóm mục tiêu có thể đạt + rủi ro + phương án.
**Màn Hôm nay:** 1 CTA, tiến độ phần bắt buộc, lý do; xem kế hoạch 7/30/90/180 ngày theo outcome; chỉnh lịch. **Test:** ngày nghỉ, 0/10/180/720 phút, cài đặt sai, lệch kỹ năng, mục tiêu xung đột, đổi tz/DST, quá ngày thi, học liệu chưa duyệt, hai thiết bị cùng chỉnh.

### 6.3 LES & PRO — Bài học, tiến bộ

**Lõi:** chọn cấp/track → xem mục tiêu bằng hành động → quan sát mẫu → luyện có hỗ trợ → tự áp dụng → giải thích → đánh giá câu mới → đặt lịch ôn → **nhiệm vụ dùng (P7)**. Bài 5–8 phút, 8–16 tương tác, ≤ 3 dạng câu mới/bài, đáp án xác định, bỏ qua mục đã biết có chủ đích, thoát giữ tiến độ. Lưu draft, checkpoint, pack revision (pack mới phát hành giữa phiên không đổi bài đang làm).
**Tiến bộ:** dashboard theo kỹ năng, phân biệt _đã xem / đã luyện / làm độc lập / cần củng cố_, so sánh định kỳ bằng nhiệm vụ chuyển giao; thiếu bằng chứng ở kỹ năng nào hiển thị rõ; xuất dữ liệu có version. **Test:** nửa bài→đóng→mở đúng bước; xóa gói giữ lịch sử.

### 6.4 HAN — Chữ Hán (đọc, viết tay, GÕ, tải phiếu về)

**Lõi:** xem hoạt ảnh nét → tô theo → tự viết từ trí nhớ → phản hồi nét (hướng/thứ tự, trong phạm vi asset chuẩn) → đặt lịch ôn. Hiển thị cấu kiện/bộ thủ, script (Giản/Phồn), "họ hàng bộ thủ" và **"cây gia phả" chữ Hán** (tách bộ nghĩa / gốc âm của chữ hình thanh — dữ liệu tự biên soạn hoặc từ nguồn có license). **Học bộ thủ theo kiểu P4:** 30 bộ thông dụng trước (氵 水, 扌 手, 亻人, 口, 心, 艹 …), còn lại học khi gặp chữ; mỗi bộ có ý + ví dụ + mnemonic tiếng Việt.
**Chấm nét xác định** (không AI): dữ liệu nét có giấy phép xác minh (Make Me a Hanzi/Hanzi Writer — cần xác minh), đo độ gần đường chuẩn, thứ tự, hướng; gợi ý sau 2 lần sai; undo; hỗ trợ touch/bút/chuột; mất focus có hướng dẫn. **Tách bằng chứng:** nhận mặt chữ ≠ viết tay ≠ **gõ**. Thiếu asset chữ → học bằng hình/giải thích, ghi rõ "chưa đo viết tay".
**HAN-05 Tải phiếu luyện viết (người dùng tự in/dùng ngoài app):** nút "Tải phiếu" tạo **PDF/PNG ngay trên trình duyệt** từ dữ liệu nét đã có quyền: ô 田字格/米字格, chữ mẫu mờ để tô, thứ tự nét đánh số, hàng trống để tự viết; chọn: bộ chữ (bài này/30 bộ đầu/từ ôn yếu/tự chọn), số dòng, cỡ ô, có/không pinyin+nghĩa, Giản/Phồn; khổ A4, in đen trắng rõ; ghi nguồn dữ liệu nét ở chân trang; **chỉ chữ có quyền phân phối**. Đây là file _do người dùng tạo_, không vi phạm "chỉ online". Có thêm "phiếu tự kiểm tra" (chỉ nghĩa/pinyin, trống chữ Hán) + "đáp án" tách trang.
**HAN-06 Luyện gõ:** chế độ gõ Pinyin→chọn chữ (mô phỏng IME), nhập đúng thanh/số, gõ từ/câu; hỗ trợ IME thật (không submit khi Enter đang chọn ứng viên); đo tốc độ/độ đúng; nhãn "bằng chứng gõ". Gợi ý cài bàn phím Pinyin trên Windows/Android/iOS (hướng dẫn ngắn, không ép).
**AI-off:** toàn bộ chạy. **Test:** nét sai/thừa/thiếu, đảo thứ tự, undo, nhiều ngón, bút, chữ phồn thể đúng font, xuất PDF đúng ô và chữ, IME composition.

### 6.5 PRN — Phát âm & thanh điệu (xây nền, P3)

**Lõi:** **trang tham khảo phát âm** (bảng thanh mẫu/vận mẫu tra cứu được, ký hiệu 4 thanh, nghe từng âm) + bảng thanh mẫu/vận mẫu/4 thanh + thanh nhẹ; **bài cơ chế tạo âm** (vị trí lưỡi, bật hơi/không bật hơi, tròn môi; hình minh họa gốc, không video của người khác); cặp dễ lẫn của người Việt (j/q/x, zh/ch/sh, n/ng, ü, thanh 1 cao hơn thanh ngang tiếng Việt, thanh 4); biến điệu 一/不/thanh 3/thanh nhẹ; **cấm "âm bồi"** — chỉ so sánh với tiếng Việt kèm cảnh báo khác biệt. Quy trình: nghe đối chiếu → chọn → nghe giải thích → ghi âm → nghe A/B → thử lại. **Tiến trình đơn→2→3 âm tiết→câu→đoạn**; sổ "âm tôi hay nhầm" tự tích lũy từ lỗi thật; dành 1–4 tuần đầu, không chặn bài khác. Tô màu thanh + đường cong (mù màu). Âm mẫu đã kiểm (không TTS chưa nghe kiểm). **Test:** `lüè`, đa âm, lọc dấu, giọng/vùng, mic bị từ chối, thiếu audio.

### 6.6 DIC — Từ điển & tìm kiếm

Nhập Hán, pinyin số/dấu/trần, tiếng Việt có/không dấu, Hán–Việt; chính xác trước, rồi biến thể/giản–phồn. Trong bài: chạm token (câu đã tách từ) → nghĩa phù hợp ngữ cảnh trước + các nghĩa khác + giải thích khi mơ hồ → **lưu thẻ ≤ 2 chạm** (lưu đúng `senseId`, câu gốc, audio, đích quay lại). Tra toàn cục: bài, từ, ngữ pháp, tài nguyên. Phím tắt, quay lại đúng đoạn đang đọc. Nguồn: CC-CEDICT + Hán–Việt (ghi công). OCR ảnh = mở rộng sau khi chứng minh nhu cầu/quyền. Kết quả có nút _nghe_, _nét_, _ví dụ_, _Tìm thêm ví dụ_ (YouGlish/Forvo). **Test:** từ mơ hồ, chữ lạ, tìm không dấu, giản/phồn.

### 6.7 GRM — Ngữ pháp

Thư viện tra theo **chức năng + cấp** (không dài dòng), giải thích tiếng Việt qua _câu đúng / câu dễ sai (lỗi người Việt: trật tự từ kiểu Việt, thiếu lượng từ…) / giới hạn dùng / trang trọng / cặp đối chiếu_; bài chọn, sắp xếp, sửa câu, sinh câu, nói/dùng trong thông điệp mới; chấp nhận nhiều đáp án đúng nghĩa-dạng; bài mở dùng rubric + đáp án neo. Luồng: tra từ bài → học cấu trúc → thử ví dụ mới → quay lại vị trí cũ. Ngữ pháp là _câu đặt ra từ từ vựng đã học_ (liên kết thẻ). **Test:** đáp án đúng thứ tự khác, `了` đa chức năng, giữ trạng thái khi tắt gợi ý.

### 6.8 LIS — Nghe

Chọn theo mục tiêu/độ khó/thể loại. Chuẩn bị ngữ cảnh → nghe ý chính → nghe chi tiết → trả lời → xem transcript/từ → nghe lại đoạn sai → kiểm đoạn mới. Dạng: hội thoại, thông báo, bài giảng, podcast trích có quyền, **nghe chép (dictation)**, nối thông tin. Tua theo câu, vòng lặp, tốc độ 0.75–1.25, transcript theo cue, nhãn giọng. **Dictation:** chuẩn hóa rõ (dấu, script, khoảng trắng), chấm độ khớp nội dung với các đáp án hợp lệ, highlight sai, nghe lại từng câu. Audio hỏng trong bài đo → không chấm câu đó là lỗi người học. Gợi ý **tắm ngôn ngữ 20 phút** (P10) với nội dung đúng cấp. **Test:** câu dài, resume gần mốc, bị chặn autoplay, cue khuyết.

### 6.9 RED — Đọc

Bài phân cấp theo dạng, độ quen từ vựng, cấu trúc; ý chính → tình tiết → suy luận → nối dữ kiện; cấp cao so sánh nguồn. Font lớn; **chạm tra đúng nghĩa**; đọc từng dòng theo audio; pinyin/dịch bật riêng; bookmark; lưu vị trí theo đoạn/ID; bài đo thì ẩn gợi ý trước khi nộp. **"Chỗ vướng" → thẻ** (vòng Jiayou). **Test:** bài dài, chọn văn bản, từ mơ hồ, HTML an toàn, font phồn thể đúng.

### 6.10 SPK — Nói (Speaking Gym, nói thật, P7/P11)

| Chế độ                       | Luồng                                                                                                  | Nhãn                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| **Phản xạ**                  | nghe/hình/cue Trung → tự nói → gợi ý sau khi thử → nói lại câu khác; Việt là phao ẩn (`lifeline_used`) | —                                                       |
| **Shadowing**                | nghe → chọn câu/tốc độ → lặp → ghi âm → nghe A/B; so **đường cao độ + độ dài**                         | _Đo được_ ("gần/xa mẫu"; **không** gọi là điểm phát âm) |
| **Nghe chép**                | 6.8                                                                                                    | _Đo được_                                               |
| **Đọc theo kịch bản**        | đọc câu; nhận dạng cho "Nghe ra: …" để tự đối chiếu                                                    | _Đo được một phần_                                      |
| **Kể lại 3 câu** (P11)       | sau mỗi bài nghe/video/đọc: tự nói điều vừa xem; tự nghe lại; checklist rubric                         | _Tự đánh giá_                                           |
| **Kịch bản nhánh**           | mục tiêu + vai + lựa chọn có hệ quả → nói/gõ/chọn → tổng kết                                           | không AI                                                |
| **Hội thoại AI (Phòng nói)** | nhân vật AI theo tình huống/cấp; xem 6.10.2                                                            | _AI nhận xét, có thể sai_                               |
| **Nhật ký & Mirror**         | ghi âm riêng tư, nghe lại theo tuần, so 1 tiêu chí; xóa từng bản                                       | _Tự đánh giá_                                           |
| **Nhiệm vụ thật**            | tự ghi → luyện với người → làm 1 hành động ngoài app → phản hồi                                        | —                                                       |

**Luật nói:** không đỏ, không điểm khi đang nói; phản hồi sau lượt ≤ 3 ý + một việc làm lại; luôn "Nói lại"; nút ghi lớn, đồng hồ, chỉ báo đang ghi; xin mic ngay trước khi cần, từ chối → đường thay thế; thiếu dữ liệu đáng tin → **"Chưa đủ dữ liệu để góp ý phát âm"**; cấm `Math.random`/so ký tự/chia đều đoạn để suy ra điểm phát âm; chấm thanh điệu chỉ khi có bộ audio gán nhãn được thẩm định; `onsetLatency` chỉ khi VAD tin cậy; tôn trọng giọng vùng; ghi âm riêng tư mặc định, lưu cục bộ, không upload ngầm.

**6.10.2 Nói với AI lâu mà vẫn miễn phí — thiết kế "Phòng nói"** (không hứa vô hạn; hứa _công bằng, minh bạch, luôn có đường thay thế_):

1. **Tách lượt:** mỗi lượt nói 15–60 giây → STT → LLM đáp ngắn ≤ ~40 chữ Hán đúng cấp → TTS/âm máy. Phiên _dài_ = nhiều lượt nhỏ, không streaming liên tục.
2. **Nén ngữ cảnh:** system prompt ≤ ~300 token; chỉ gửi 3–4 lượt gần nhất + _tóm tắt cuộn_ (cập nhật mỗi ~6 lượt); không gửi tên/email; prompt có phiên bản.
3. **STT miễn phí theo tầng:** (a) nhận dạng trình duyệt (miễn phí, tùy trình duyệt — Safari hạn chế) → (b) Whisper qua nhà cung cấp có gói miễn phí (xác minh hạn mức) → (c) tùy chọn **"chạy trên máy tôi"** (mô hình Whisper nhỏ trong trình duyệt, tải một lần, không tốn quota, chất lượng thấp hơn — phải benchmark) → (d) ghi âm + tự đối chiếu.
4. **Ngân sách phút nói AI công bằng:** server tính "phút nói AI còn lại hôm nay" = quota nhà cung cấp còn lại ÷ số người đang hoạt động, có sàn mục tiêu (vd. ≥ 10 phút/ngày — _chỉ là mục tiêu, đo thật rồi chốt_), hiển thị **thanh còn lại** trung thực; nhiều nhà cung cấp độc lập + mạch ngắt; hết ngân sách → **không chặn học**: chuyển sang kịch bản nhánh/Shadowing/Phản xạ (không AI, không giới hạn) hoặc đặt lịch "mai mở lại".
5. **Độc thoại 2–5 phút** (kể chuyện/thuyết trình): ghi **cục bộ**, chia đoạn 30–60 s có chunk ID/timestamp để STT, **chỉ 1 lần gọi LLM ở cuối** để nhận xét (rẻ), cho nghe lại/tự chấm; kiểm thật trên iOS/Android/desktop; xử lý tab ngủ/khóa màn.
6. **Người thật > AI** cho giao tiếp thực (P12): gợi ý "lịch nói tuần", ghép cặp luyện (cộng đồng, P6, tùy chọn).
7. **Nhãn & an toàn:** "AI nhận xét, có thể sai"; Nhí: không hội thoại tự do. Benchmark theo 8.4 trước khi bật.

**Test:** AI-off, hết quota giữa phiên, STT sai ngôn ngữ, hủy/bấm lại, mic từ chối, tab nền, mất mạng giữa lượt.

### 6.11 WRI & TRN — Viết văn bản, dịch

**WRI:** theo cấp/thể loại (tin nhắn, email, đoạn kể, báo cáo, lập luận, tổng hợp): mục tiêu + người nhận + giới hạn + rubric → lập ý → viết + lưu nháp → tự rà checklist/bài mẫu → viết lại → so sánh bản trước/sau. Chinese IME, giữ caret, undo khi autosave, bộ đếm Hán theo quy tắc đề, không submit khi Enter chọn ứng viên. AI góp ý theo trích đoạn + tiêu chí (tùy chọn, nhãn). **TRN:** dịch có bối cảnh, glossary, đáp án neo, rubric giữ nghĩa/giọng/thuật ngữ/bỏ sót; chia _người chấm / tự chấm / AI nhận xét có nhãn_; chấp nhận diễn đạt khác nhưng giữ nghĩa.

### 6.12 CUL — Văn hóa

"Một phút văn hóa" sau bài: vùng/tình huống đời sống/công việc/du học; nhiều phương án lịch sự + điều kiện dùng; gắn nhiệm vụ thật; nguồn rõ, không suy diễn cả vùng từ một mẫu; có lối học nội bộ khi link ngoài hỏng.

### 6.13 RES — Tài nguyên ngoài (Resource Hub)

Video/podcast/tài liệu công khai theo cấp/mục tiêu (P10). Mỗi mục: tiêu đề, chủ đề, cấp, giọng, thời lượng, mốc dùng, nền tảng, nguồn, license/điều kiện nhúng, ngày kiểm, trạng thái `ok/redirect/geo_unknown/stale/broken`; mỗi link có **hoạt động nội bộ tương đương** (câu hỏi, từ khóa, "Kể lại 3 câu"); nhúng theo click, không tải/rip/rehost; người duyệt khi thay thế. Link-out từng từ: YouGlish/Forvo/Hanzii (6.1.E).

### 6.14 TUT — Gia sư AI

Chọn một đoạn học → giải thích theo cấp **dựa trên nội dung đã duyệt có ID nguồn** → hỏi 1 câu kiểm lại; góp ý nói/viết theo bằng chứng, nhãn AI; AI bận → ghi chú/ví dụ/FAQ đã duyệt; không tự phát hành nội dung sinh lúc chạy; không đưa dữ liệu cá nhân vào log.

### 6.15 ACC — Tài khoản, hồ sơ, dữ liệu

Guest học ngay → magic link (Google hoãn) → hồ sơ, tùy chọn (cỡ chữ, sáng/tối, giảm chuyển động, pinyin/dịch, giọng, giờ nhắc, thống kê tắt/bật). Nâng guest→tài khoản: xem trước số mục, ghép idempotent, giữ draft tới khi server xác nhận; tách local store theo guest/user; đăng xuất dọn dữ liệu riêng. **Xuất dữ liệu** (JSON có version) + **xóa tài khoản** (≤ 3 chạm, xác thực lại, dọn media, trạng thái + retry). Thông báo: ít, giờ yên tĩnh, tắt dễ.

### 6.16 ADM — Biên tập & quản trị

Role editor/reviewer/publisher/moderator/support quyền nhỏ nhất; schema/CLI + review log từ G0, CMS khi cần; import khô, diff, preview role learner, review queue, approve theo scope, publish revision, rollback, báo lỗi học liệu, audit log; **khóa publish khi validator/rights/review không đạt**.

### 6.17 COM — Cộng đồng nhẹ (Phase 6, tắt mặc định)

**Vòng luyện cùng nhau:** nộp bản đầu → chọn phạm vi chia sẻ → 1–2 góp ý gắn đoạn/câu theo rubric ("đoạn nào rõ / điểm cần sửa / gợi ý thử lại") → làm lại → xem trước/sau. Riêng tư mặc định, xem trước ai thấy được, rút lại/xóa, report/mute/block, queue kiểm duyệt có audit, không ghép người lớn–trẻ, không chat riêng với người lạ, dữ liệu nhóm không vào AI. Người mới không có bạn → route về rubric tự đánh giá.

### 6.18 EXAM — Trung tâm thi

Bốn chế độ: **Luyện theo dạng · Luyện trọn bộ đề · Thi thử toàn bộ · Placement/định kỳ**. Catalog hiển thị: kỳ thi, phiên bản, cấp/band, thời lượng, các phần, thiết bị, quyền mic, rubric, ngày kiểm. `ExamBlueprintVersion` + `FormVersion` bất biến (số câu, thời lượng, audio/replay, nộp bài, nguồn, quyền, hash, đáp án, rubric); validator kiểm đủ nhóm/số lượng/thời gian/media/đáp án rõ nghĩa/không lộ nội dung/cờ duyệt. Preflight (tải media, thử loa/mic, chính sách giờ); state machine `ready → in_progress → submitting → submitted → scored_partial/complete` + `interrupted/expired`; lưu từng câu idempotent; resume sau reload; không kéo dài giờ ngầm; mất mạng báo phần đã lưu; lỗi audio/mic → phần "chưa làm được". Online: chỉ trả câu/phần đang mở, đáp án sau nộp. Chấm: khách quan tự động (đúng/tổng, ngưỡng chỉ khi có công thức đã xác minh); viết/nói/dịch = rubric/tự đối chiếu/AI nhận xét nhãn; **không "điểm HSK dự đoán"** (HSK 7–9 dùng IRT của đơn vị tổ chức → điểm thô, nhãn luyện tập). Nhãn cố định: **"Luyện tập mô phỏng, không phải đề thi chính thức."** Sau khi xong một cấp → gợi ý đề đúng cấp (P13). **Test:** thiếu câu/clip, lộ đáp án, passage dùng chung, autoplay chặn, mic từ chối, hết giờ khi tắt màn, reload, nộp lặp, đổi bản đề giữa chừng; chạy trọn 1 form đã duyệt mỗi cấu hình phát hành.

---

## 7. NỘI DUNG, CHUẨN HSK & HỌC LIỆU

**7.1 Nguyên tắc:** giấy phép trước nội dung sau (mỗi tệp có `source`+`license`) · chất lượng hơn số lượng (một chặng HSK1 đúng, có âm thanh, hơn 10 cấp dở) · gói JSON có schema, phiên bản, kiểm tự động · không phụ thuộc nội dung cũ chưa audit · sửa bằng revision, giữ attempt cũ, có đính chính và cách ẩn bản lỗi.

**7.2 Registry chuẩn (mọi dữ kiện `needs_verification` tới khi đối chiếu PDF gốc):** `gf0025_2021` (3 bậc 9 cấp, 5 kỹ năng nghe/nói/đọc/viết/dịch, hiệu lực 01/07/2021) · `hsk_3_0_1_6` · `hsk_3_0_speaking_3_6` · `hsk_7_9` (bài thi chung 5 phần; CTI mô tả "91 câu/nhiệm vụ theo cách đếm của CTI"; mốc học 7/8/9 vẫn có outcome riêng) · `hsk_legacy_2_0`, `hskk_legacy`, `tocfl_<ver>` (theo nhu cầu có căn cứ) · `jiayou_<ver>`.
**Mốc (đối chiếu 28/11/2026, xác minh lại tại điểm thi):** CTI thí điểm thứ hai 20/09/2026; lịch chính thức toàn cầu từ **13/12/2026**; đề cương CTI ghi công bố 11/2025, áp dụng 07/2026 — lưu riêng ngày đề cương và ngày mở thi.
**Số liệu cần đối chiếu (trí nhớ; KHÔNG hiển thị khi chưa `verified`):** từ tích lũy 1:500 · 2:1.272 · 3:2.245 · 4:3.245 · 5:4.316 · 6:5.456 · 7–9:11.092; chữ Hán 300/600/900/1.200/1.500/1.800/3.000. Phân biệt mục từ/biến thể/nghĩa/mục mới/tích lũy/nhận diện vs viết tay; test ranh giới; chỉ hiển thị độ phủ khi truy nguyên mẫu số.
**Quy tắc nhập chuẩn** (`docs/facts/hsk-facts.yml`): `id, claim, sourceUrl, publisher, documentVersion, publishedAt, syllabusEffectiveAt, rolloutAt, verifiedAt, pageOrTable, checksum, rightsStatus, status, verifiedBy`. Số trang đề cương (nhiệm vụ tr.1, chủ đề tr.55, từ vựng tr.76, chữ Hán tr.352, viết tay tr.374, ngữ pháp tr.382) chỉ dùng với đúng bản PDF đã đối chiếu. Bất đồng → `needs_verification`.
**Nguồn khởi đầu:** GF 0025–2021 (moe.gov.cn) · CTI (chinesetest.cn/HSK, PDF đề cương, HSK 7–9, HSK Speaking) · TOCFL (tocfl.edu.tw) — URL chi tiết ở `docs/source-registry.md`.

**7.3 Nguồn dữ liệu miễn phí (xác minh giấy phép từng nguồn):** CC-CEDICT (CC BY-SA) · Unihan (`kVietnamese`, đối chiếu tay) · Make Me a Hanzi/Hanzi Writer (xác minh) · Tatoeba (CC BY) · Wikisource/Wiktionary (CC BY-SA) · Openverse/Wikimedia Commons (ảnh, lọc license) · miền công cộng · nội dung tự viết · danh sách từ HSK chỉ như tham chiếu. **Không dùng:** giáo trình in, đề thi, ảnh/âm/bộ thẻ của app đối thủ, lời bài hát, phụ đề tải từ web.

**7.4 Nhãn trạng thái:** `draft` (không phát hành) → `auto-checked` (phát hành nhãn **"Thử nghiệm"**) → `owner-reviewed` (không ghi "chuyên gia") → `expert-reviewed` (chỉ khi có tên/ngày trong `docs/review-log.md`). **Agent không được tự gán `*-reviewed`.**

**7.5 Pipeline & kiểm tự động (CI, đỏ = chặn merge):** schema; id duy nhất/gần trùng; liên kết thẻ↔bài; **pinyin khớp chữ theo ngữ cảnh** (đa âm, biến điệu); chữ nằm trong phạm vi cấp (báo tỷ lệ token ngoài cấp, tokenizer có version); câu hỏi đúng một đáp án, nhiễu hợp lý, không lộ đáp án; trùng câu dạy/luyện/đề đo; giản–phồn; audio/cue; nguồn+license; mức tuổi. Rồi: chủ dự án duyệt theo phiếu (A.3) → AI hãng khác _tìm lỗi nghi ngờ_ (không chứng nhận) → báo lỗi người dùng → revision → (khi có) người bản xứ/giáo viên duyệt mẫu 5–10%/đợt. **Coverage** cấp × outcome × kỹ năng × loại bài × script × phiên bản (nháp/duyệt/phát hành/thiếu/chờ quyền); một cấp chỉ gọi "đầy đủ" khi phủ 100% danh mục đã xác minh + đủ hoạt động + bằng chứng QA; trước đó "bản xem trước".
**7.6 Bản đồ năng lực (mục tiêu bài tập; đối chiếu mô tả chính thức trước khi gắn nhãn HSK):** Nhập môn (nghe âm quen, giới thiệu tên) · Sơ cấp 1–3 (hỏi giá/gọi món; hẹn lại giờ; kể việc) · Trung cấp 4–6 (so sánh phương án, email; tóm tắt họp; đề xuất có phản biện) · Cao cấp 7–9 (tóm tắt/dịch chuyên môn; tổng hợp nguồn; bảo vệ lập luận). Mỗi outcome có ID, phiên bản, can-do, điều kiện, tiêu chí, prerequisites, rubric có ví dụ neo, hoạt động, bằng chứng từ nhiệm vụ mới.
**Khối lượng mục tiêu (kế hoạch, đếm bài/task duy nhất+revision):** Nhập môn 7 bài · HSK1–3: đọc 25/30/40, nghe 40/60/90, nói 15/20/25, viết 10/12/15 · HSK4–6: 45/55/65 · 100/130/160 · 30/40/45 · 18/22/26 · 7–9: 90 đọc, 200 nghe, 60 nói, 36 viết, 30 dịch · đề: ≥ 1 form duyệt để mở thử, ≥ 3 form/blueprint để gọi "thư viện đầy đủ". _Mục tiêu, không phải hiện trạng._

---

## 8. HỆ THỐNG AI — MIỄN PHÍ, NHIỀU TẦNG

1. **AI là gia vị.** Mọi luồng lõi không gọi AI; mỗi chỗ dùng AI có hạ cấp xác định + test.
2. Không gửi dữ liệu cá nhân; chỉ nội dung ẩn danh tối thiểu; khóa chỉ ở server.
3. Mọi đầu ra AI qua schema (Zod), lọc an toàn, nhãn "AI nhận xét, có thể sai", nút Báo cáo; chống prompt injection (nội dung người dùng là khối dữ liệu).
4. Hạn mức/điều khoản miễn phí thay đổi → mọi con số `needs_verification`; sống được khi bất kỳ nhà cung cấp nào biến mất.

| Tầng                                  | Cách hoạt động                                                                                                                                                                                                   |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L0 Xác định                           | quy tắc, SRS, so pinyin/nét/pitch — không bao giờ sập                                                                                                                                                            |
| L1 Nội dung dựng sẵn                  | giải thích, ví dụ, hội thoại, câu hỏi đã kiểm                                                                                                                                                                    |
| L2 Bộ nhớ đệm                         | phản hồi AI cho đầu vào chuẩn hóa                                                                                                                                                                                |
| L3 Router nhiều nhà cung cấp miễn phí | `generate({task,input,schema,timeoutMs})`; cấu hình bằng tệp; mạch ngắt + backoff/jitter + đếm hạn mức + chia tải; **≥ 3 nhà cung cấp độc lập** trước khi bật tính năng AI nào; prompt có phiên bản + golden set |
| L4 AI tắt                             | UI ẩn/đổi tính năng AI; phần còn lại chạy                                                                                                                                                                        |

**Hạ cấp:** "Vì sao sai?"→giải thích dựng sẵn · T3→kịch bản chọn câu · nhận xét bài viết→checklist+mẫu · gợi ý→quy tắc · nhận dạng giọng→nghe–nhại+pitch · tutor→FAQ đã duyệt.
**8.4 Benchmark trước khi chọn** (từng tác vụ: tutor, chat vai, STT, TTS, chấm thanh điệu): bộ mẫu có quyền; đúng rubric, lỗi cấu trúc, CER, latency p50/p95, fallback rate, chi phí; thiếu khóa/quota = **chưa đo**. Ứng viên (xác minh sau): Gemini, Groq, OpenRouter free, Cloudflare Workers AI, Edge/Piper TTS, Whisper trong trình duyệt, Ollama local (không phải dự phòng cho server công cộng).
**8.6 Ngân sách 0đ:** hạ tầng miễn phí, **không bật billing/tự nâng gói**; trang công khai "Jiayou vận hành thế nào"; cảnh báo 70% hạn mức; khi vượt: bật cache → tắt AI không lõi → tối ưu cache → (cuối) ủng hộ tự nguyện, không paywall; mô hình chi phí thực cho beta 50 rồi 500/1.000+.

---

## 9. KIẾN TRÚC & DỮ LIỆU

**Nguyên tắc:** YAGNI; modular monolith; tách _ngôn ngữ_ khỏi _nền tảng_ (đặc thù tiếng Trung ở `lang-zh`); máy chủ là nơi lưu chính, trình duyệt chỉ giữ phiên tạm; chưa xây ngôn ngữ thứ hai; một implementation duy nhất cho resolver/validator/luật miền.

```
apps/web/ (Next.js App Router) · packages/core (SRS, planner, lesson-engine, continue-selector, seeded-rng)
packages/lang-zh (pinyin, thanh, tách từ, Hán–Việt, luật HSK) · packages/content-schema (Zod+validator)
packages/ui (token, component, mascot) · packages/ai-router (P3) · content/zh/{packs,copy}
supabase/migrations · tests/{unit,integration,e2e} · docs/ · tools/
```

**Dữ liệu (Supabase/Postgres, RLS MỌI bảng):** `profiles, content_packs, items(lexeme_senses…), lessons, study_events, review_cards, review_logs, reports, ai_cache, feature_flags, consents` + mở rộng. Mỗi bảng FK/checks, id ổn định, unique idempotency, index theo user/thời gian. Người dùng chỉ đọc/ghi dòng của mình; nội dung công khai chỉ đọc; quản trị qua server. **Mỗi migration kèm test RLS** (A không đọc/sửa/xóa dòng B; guest bị chặn). Migration expand-only, idempotent, một nguồn (Supabase CLI).
**Đồng bộ (online-only):** sự kiện học theo lô nhỏ, idempotent (`event_id`); máy chủ thắng; hai thiết bị hợp nhất theo thời điểm; `reviewId, cardId, timestamp, rating, algorithmVersion` bất biến, replay xác định. Khách→tài khoản: xem trước, ghép idempotent, tách store theo guest/user.
**Auth:** magic link + khách; Google OAuth hoãn (code giữ, nút tắt cờ); không lộ tài khoản tồn tại; allowlist redirect theo môi trường.
**Môi trường:** dev (Supabase Docker local riêng) / staging / prod tách; `.env.example` placeholder. **Chỉ dùng GitHub/Supabase/Vercel mới của Jiayou; xác minh đúng đích trước mọi push/migration/deploy; không đụng Chinese Compass, EnVi, repo cũ.**
**Hệ sinh thái (chừa đường):** hồ sơ học chung; gói ngôn ngữ cắm thêm; editor nội dung dùng lại validator; API Hán–Việt nếu license cho phép — chỉ sau G5 và có người học thật.

---

## 10. LUẬT KỸ THUẬT

**10.1 Công nghệ cố định (đổi cần ADR):** Node 22 · Next.js App Router · TypeScript **strict** · pnpm workspace · Supabase · `ts-fsrs@5.2.0` · Zod · Vitest/node:test · Playwright · axe-core · Tailwind đọc token từ `packages/ui`. Thư viện mới: lý do + giấy phép + kích thước + người bảo trì.
**10.2 Code:** cấm `any`, `@ts-ignore` · logic học = hàm thuần (clock/tz truyền vào, `policyVersion`) · mọi dữ liệu vào qua Zod · lỗi trả `Result`, không nuốt · không chuỗi UI hard-code (i18n) · không hard-code số/ngày HSK (đọc fact `verified`) · cấm `Math.random` nơi cần tái lập (`createSeededRng`) · component ≤ ~200 dòng, một trách nhiệm · không logic nghiệp vụ trong component · tên code tiếng Anh, UI tiếng Việt · chú thích nói _vì sao_ · PR nhỏ có rollback.
**10.3 Git:** `main` ← `dev` ← `feat/<task-id>-<tên>`; Conventional Commits; mỗi task có allowed paths + handoff; không push thẳng `main`; không reset cưỡng bức; giữ thay đổi người dùng.
**10.4 Bảo mật:** RLS+test; secret chỉ ở env server + quét CI; CSP chặt (liệt kê nguồn nhúng), `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`; rate limit đăng nhập/báo lỗi/AI; validate vào, escape ra; không cache dữ liệu riêng; không log secret/token/giọng/bản chép; media riêng bucket riêng + URL ngắn hạn; cập nhật phụ thuộc hằng tháng.
**10.5 Riêng tư & trẻ em:** thu thập tối thiểu; chính sách tiếng Việt dễ hiểu; xuất + xóa tài khoản trước khi mở ngoài; trẻ em: xác minh luật (Nghị định 13/2023/NĐ-CP, Luật Bảo vệ dữ liệu cá nhân — _cần xác minh, không phải tư vấn pháp lý_) qua **R-04** trước Phase 5; không quảng cáo/theo dõi/liên kết ngoài ở chế độ Nhí. Analytics ẩn danh, tắt được.
**10.6 Hiệu năng (điện thoại tầm trung + 4G):** LCP ≤ 2,5 s · INP ≤ 200 ms · CLS ≤ 0,1 · JS đầu ≤ 170 KB gzip (đổi bằng ADR có số). Font subset + `swap`; audio/ảnh nạp khi cần; lazy adapter nặng; công bố số đo cùng điều kiện.
**10.7 Truy cập (WCAG 2.2 AA):** tương phản 4,5:1/3:1; bàn phím đủ; focus rõ; nhãn mọi điều khiển; không thông tin chỉ bằng màu; `prefers-reduced-motion`; chạm ≥ 44×44; lỗi liên kết ô nhập; `lang` đúng; reflow 320 px & zoom 200%; IME-safe.
**10.8 Cờ tính năng:** chưa xong → sau cờ mặc định **tắt**; cờ có chủ + ngày xóa; dịch vụ ngoài bọc lớp thay thế được.

---

## 11. GIAO DIỆN — ĐẸP, HIỆN ĐẠI, THU HÚT NGAY

### 11.1 Bản sắc: **Đèn lồng** (chủ dự án chọn 01/12/2026)

Tươi vui, năng động, giỏi giang: nền kem ấm, mực mận đậm, **son đỏ = hành động chính**, vàng đèn lồng = điểm nhấn, tím mận = thương hiệu, **ngọc bích (jade) = phản hồi đúng/thành công**; chữ Hán là nhân vật chính; có Tiểu Long. (Tài liệu quan trọng đề nghị jade+trắng ấm; chủ dự án đã chọn Đèn lồng và cho phép giữ — jade vẫn có mặt ở vai trò "đúng".) Sáng/tối riêng token; mặc định theo hệ điều hành; không nhấp sáng lúc khởi tạo. **Token thật ở `packages/ui/tokens/`** — bảng dưới chỉ để tra, mâu thuẫn thì token repo thắng + ghi decision-log.

| Token                               | Sáng                              | Tối                               |
| ----------------------------------- | --------------------------------- | --------------------------------- |
| `--bg`                              | `#FFF9F2`                         | `#28162D`                         |
| `--surface` / `--surface-2`         | `#FFFFFF` / `#F7E8EE`             | `#352039` / `#472743`             |
| `--ink` / `--muted`                 | `#29182E` / `#65485F`             | `#FFF2EC` / `#DEC5D6`             |
| `--primary` / `--on-primary`        | `#A1332B` / `#FFFFFF`             | `#FFCC74` / `#28162D`             |
| `--brand-violet` / `--gold`         | `#623392` / `#FFE1A0`             | `#CEAAFF` / `#FFCC74`             |
| `--success` / `--info` / `--danger` | `#08654E` / `#1A5988` / `#9D2A48` | `#62E0B4` / `#91DEFF` / `#FFA5B2` |
| `--tone-1…4`                        | `#1D5FB8 #0B6B53 #6D3A9C #B42318` | `#87C3FF #74E2BD #D9ACFF #FFAAA2` |

Tương phản kiểm bằng `pnpm contrast` (chữ ≥ 4,5:1; lớn/UI ≥ 3:1). Không pure black trên pure white. Màu nhận diện _nhóm cấp_ (Nhập môn · Sơ cấp · Trung cấp · Cao cấp) lấy **từ token có sẵn**, luôn kèm nhãn chữ.

### 11.2 Năm chữ D (kiểm mỗi màn)

**Desirable** đẹp ngay cái nhìn đầu (1 lời hứa, 1 CTA, chữ Hán lớn, minh họa gốc) · **Delightful** phản hồi ≤ 200 ms, micro-interaction nhẹ, Tiểu Long đúng lúc · **Doable** tác vụ chính ≤ 3 thao tác · **Dependable** không layout shift/kẹt/mất nháp, nút nộp khóa ngay sau click, nói rõ phần đã lưu · **Distinct** chất riêng từ học liệu tiếng Việt, tiến bộ có chứng cứ (không bản sao Linear/Notion/Duolingo).

### 11.3 Chữ · khoảng cách · chuyển động

- **Chữ:** Be Vietnam Pro + Noto Sans SC/TC theo `lang`; scale `12/14/16/18/20/24/32/40`; Hán học `48/72/96/128`; weight 400/500/600–700; body 16–18; line-height 1,5; tiêu đề 1,25 (dòng chồng dấu Việt ≥ 1,3); dòng có pinyin trên Hán ≥ 1,8; dòng đọc ≤ 70 ký tự; chỉnh 100/125/150%; fallback stack đủ.
- **Khoảng cách:** lưới 4 (`4/8/12/16/20/24/32/40/48/64/80/96`); radius `8/12/20/full`; shadow 3 mức; lề 16/24; khung ≤ 1120; whitespace hào phóng.
- **Chuyển động:** `120/200/320 ms`, chỉ `transform/opacity`, ease-out vào/ease-in ra; không lặp vô hạn trừ chỉ báo tải; `prefers-reduced-motion` → mờ/khung cuối; nút `scale(.98)` khi nhấn.

### 11.4 Bố cục & điều hướng

Điện thoại: thanh dưới 5 mục **Hôm nay · Học · Ôn · Khám phá · Tôi**, tra nhanh luôn sẵn, nút chính ở vùng ngón cái. Máy tính: thanh bên trái thu gọn, nội dung giữa, khung tra từ bên phải. Trong bài: ẩn điều hướng, chỉ X + tiến độ + nút kiểm tra; thoát hỏi nhẹ và giữ tiến độ. Skip link, landmark, heading đúng thứ tự, deep link quay lại đúng chỗ.

### 11.5 Công thức "xây một trang" (dùng cho mọi màn)

1. ghi mục đích + lời hứa L1–L5 · 2) phác mobile, **một việc chính** · 3) chọn component có sẵn; thiếu thì tạo (biến thể+trạng thái+test) · 4) chỉ token · 5) đủ trạng thái (bảng 11.6), i18n, a11y · 6) test: component, E2E, ảnh, axe · 7) chụp 360/768/1280 × sáng/tối + zoom 200%/400% · 8) ghi `friction-log` · 9) tự chấm 5D.

### 11.6 Trạng thái bắt buộc mỗi màn

| Trạng thái    | Yêu cầu                                                                |
| ------------- | ---------------------------------------------------------------------- |
| Đang tải      | skeleton đúng kích thước, không nhảy bố cục (không spinner toàn trang) |
| Rỗng          | giải thích + một hành động                                             |
| Lỗi           | xin lỗi + **Thử lại** + đường thoát; nói rõ còn lưu gì                 |
| Thành công    | phản hồi cụ thể + bước kế                                              |
| Ngoại tuyến   | giữ phiên tạm + trang "Đang ngoại tuyến"                               |
| (khi áp dụng) | AI tắt · từ chối quyền · hết phiên · đang đồng bộ                      |

### 11.7 Bố cục các màn chính (phác bằng chữ để AI dựng đúng)

- **Hôm nay:** lời chào theo tên → _CTA lớn_ "Tiếp tục: <tên bài> (còn 4 phút)" + lý do 1 dòng → ô tra từ → nút **"Ôn nhanh 5 thẻ"** 1 chạm → ≤ 3 nhiệm vụ (ôn 8 thẻ · 1 bài · nói 1 câu) → lưới cấp có màu + 4 hoạt động → lịch 90 ngày nhỏ + streak (không nhắc ngày bỏ lỡ). Chân trang/Tôi có link **"Nguồn & bản quyền học liệu"** (4.4 #10). Khách: hero "Học thử" + thẻ mẫu thật có phản hồi (không số người học).
- **Bài học:** thanh tiến độ + X · khối câu hỏi (Hán lớn) · vùng trả lời (≥ 44 px) · phản hồi đúng/sai nhẹ + giải thích 1–2 dòng + "Tiếp" · Tiểu Long góc nhỏ.
- **Thẻ từ / ôn thẻ:** như 6.1.B/F; ôn: một thẻ giữa màn, 4 nút ở vùng ngón cái, phím 1–4, thanh còn lại.
- **Tra từ:** ô tìm to · kết quả theo nghĩa phù hợp trước · nút Lưu ≤ 2 chạm.
- **Luyện viết:** ô viết lớn + mẫu mờ + nét đánh số + nút Tải phiếu.
- **Phòng nói:** cảnh tình huống · nút ghi lớn · đồng hồ · "Nói lại" · thanh phút AI còn lại (trung thực) · nút chuyển sang kịch bản.
- **Thi:** preflight (loa/mic) → bắt đầu → timer rõ → điều hướng phần → nộp (khóa ngay) → báo cáo kèm phần chưa chấm.

### 11.8 Component lõi (`packages/ui`, chỉ token)

`Button`(primary/secondary/ghost/danger × default/hover/active/disabled/focus-visible/loading) · `IconButton` · `Card` · `ProgressBar` · `Chip` · `Input` · `Toast` · `Dialog/Sheet`(focus trap, Esc, khôi phục focus) · `Tabs` · `Tooltip` · `Skeleton` · `EmptyState` · `HanziBlock` · `PinyinText`(ruby) · `ToneBadge` · `AudioButton` · `FlashCard` · `RatingButtons`(Quên/Khó/Nhớ/Dễ) · `StrokeCanvas` · `StreakBadge` · `LessonCard` · `QuestionCard` · `ReportFlag` · `Mascot`. Mỗi cái: biến thể, trạng thái, doc ngắn, test giao diện.
**Hán–pinyin–Việt:** thứ tự Hán→pinyin→Việt→Hán–Việt→ví dụ; pinyin dùng `ruby` canh giữa từng âm tiết, không xuống dòng giữa chữ và pinyin; `lang="zh-Hans"/"vi"`; phồn thể chỉ ở mục tham khảo, ghi rõ.

---

## 12. KIỂM THỬ

| Tầng      | Công cụ                             | Phủ                                                                                                   |
| --------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Đơn vị    | Vitest/node:test                    | SRS, chấm, planner, pinyin, schema, router AI. **Logic học ≥ 90% coverage**; mọi bug có test tái hiện |
| Nội dung  | script                              | toàn bộ gói (7.5)                                                                                     |
| Component | Testing Library                     | trạng thái, a11y                                                                                      |
| DB/RLS    | Supabase local                      | A/B + guest, migration từ trống/bản trước                                                             |
| E2E       | Playwright                          | 8 hành trình × (thường, AI-off)                                                                       |
| Giao diện | screenshot                          | trang chính × 360/768/1280 × sáng/tối                                                                 |
| Truy cập  | axe + bàn phím + trình đọc màn hình | mọi trang                                                                                             |
| Hiệu năng | Lighthouse CI                       | Hôm nay, Học, Bài, Ôn                                                                                 |

**CI trước merge:** `typecheck → lint → unit → content-check → component → e2e(smoke) → axe → build`; đỏ = không gộp. Lệnh: `npm.cmd run lint | typecheck | test | build`; tổng: `pnpm g1:verify`.
**8 hành trình E2E:** (1) khách → xong câu đầu ≤ 3 bước · (2) đăng nhập → nhập tên → lời chào đúng → Hôm nay · (3) hoàn thành bài → thoát → "Tiếp tục" · (4) ôn 1 chạm → thẻ lên lịch · (5) tra từ bằng chạm chữ · (6) báo lỗi nội dung · (7) mất mạng giữa bài → có mạng → không mất dữ liệu · (8) xuất dữ liệu + xóa tài khoản. _(Thêm theo phase: lưu từ chỗ vướng → ôn; tải phiếu PDF; xuất CSV; nói với AI hết quota → fallback; làm trọn một đề.)_
**AI-off (chaos):** mọi nhà cung cấp AI lỗi/timeout; hành trình 1–8 + Shadowing/Phản xạ xanh; T3 hạ cấp đúng. Mỗi phase; đỏ = không qua cổng.
**Khi chưa có người thật (nói thật):** dogfood 3 dòng/ngày · kịch bản nhân vật do AI đóng, nhãn "mô phỏng bởi AI" · bộ kiểm xác định (số bước, hiệu năng, tương phản, axe) · **5–10 người thật** thử 15 phút trước ra mắt rộng — không có thì **không tuyên bố "đã thử với người dùng"** · nút Báo lỗi + Góp ý luôn có.
**Checklist đóng task (pass/fail/blocked/n-a + lý do):** token & reflow · contrast · focus · dấu Việt/pinyin/CJK · loading/empty/error/retry · sáng/tối · reduced motion · quyền · AI-off · nội dung/đề · hiệu năng · rollback.

---

## 13. VIBECODE: LÀM VIỆC VỚI AI AGENT — CHÍNH XÁC, ĐỦ YÊU CẦU, TIẾT KIỆM TOKEN

### 13.1 Làn việc (một phiên = một làn, một task)

A Nền tảng (`apps/web`, hạ tầng, CI, DB, RLS) · B Giao diện (`packages/ui`, token, trang) · C Logic học (`packages/core`, `lang-zh`) · D Nội dung (`content/`, `content-schema`) · E AI (`packages/ai-router`, prompt) · F QA & tài liệu (test, `docs/`). Cần chạm làn khác → ghi `docs/handoff.md` và hỏi. Schema/contract/token dùng chung: đề xuất → **một integrator** giữ lockfile/migration/token/ledger. Agent song song dùng nhánh/worktree + port riêng.

### 13.2 Gói ngữ cảnh gọn ("Context Pack") — đọc đúng chỗ, không đọc cả file

Mỗi phiên đọc **theo thứ tự và chỉ phần cần**: (1) §0 + §13 (luôn) → (2) _mục tính năng của task_ (vd. task VOC → §6.1 + §7.4 + §11.5) → (3) `docs/handoff.md` (phần cuối) + `docs/decision-log.md` → (4) task card. **Không đọc lại cả file 90 KB.** Dùng `grep`/đọc theo số dòng; trích mục bằng "§số". Agent tạo/duy trì `docs/CONTEXT.md` (≤ 150 dòng): trạng thái cổng, lệnh chạy, cấu trúc thư mục, 10 quy ước hay sai, link tới mục — để phiên sau đọc _một file nhỏ_ thay vì quét repo.

### 13.3 Tiết kiệm token (bắt buộc)

1. **Đọc có mục tiêu:** `Grep`/`Glob` trước, `Read` kèm `offset/limit`; không đọc file đã sửa chỉ để "kiểm lại". 2. **Không dán log dài:** chạy lệnh với `| tail -40`; chỉ nêu dòng lỗi + file:dòng. 3. **Sửa bằng diff nhỏ** (Edit), không viết lại cả file; không refactor ngoài phạm vi. 4. **Test từ hẹp ra rộng:** chạy test của file/module trước → cổng đầy đủ cuối task (`pnpm g1:verify` chỉ khi cần, vì chậm). 5. **Dùng lại, đừng viết lại:** tìm component/hàm có sẵn (`packages/ui`, `core`) trước khi tạo. 6. **Một task, một phiên;** cuối phiên ghi `handoff.md` ≤ 15 dòng (đã làm/lệnh/kết quả/blocker/bước kế) để phiên sau không phải đoán. 7. **Không giải thích dài** với chủ dự án: dùng mẫu báo cáo 13.7. 8. **Song song hợp lý:** gọi công cụ độc lập cùng lúc; ủy quyền (subagent) chỉ khi quét nhiều file, và giao _câu hỏi cụ thể_, nhận _kết luận_. 9. **Dữ liệu lớn** (bài học, từ điển) nằm trong `content/` sinh bằng script, không dán vào prompt. 10. **Quyết định mặc định** (13.5) để khỏi hỏi lại những thứ nhỏ.

### 13.4 Quy trình một task (chu trình)

Đọc Context Pack → **nêu kế hoạch 3–7 dòng + tiêu chí hoàn thành _trước khi_ code** → viết/ cập nhật _test thất bại trước_ (với logic) → làm nhỏ → chạy test hẹp → thử luồng người học thật (trình duyệt/Playwright, đủ trạng thái) → chạy cổng CI → tự đối chiếu DoD + checklist 12 + omotenashi (nếu UI) → báo cáo + `handoff.md` + ledger.

### 13.5 Quyết định mặc định (không cần hỏi chủ dự án)

Tên/chuỗi UI theo giọng §5 · bố cục theo §11.7 · token có sẵn thay vì màu mới · thư viện đã có thay vì thêm mới · nhãn nội dung `auto-checked` "Thử nghiệm" · thiếu audio → cờ "Chưa có âm thanh" · thiếu ảnh → không ảnh · số/ngày HSK chưa `verified` → không hiển thị · AI lỗi → hạ cấp theo §8 · lỗi hệ thống → xin lỗi + đường ra. **Chỉ hỏi** khi: secret/billing/production/xóa dữ liệu/đổi phạm vi/cần người thật/ADR thư viện lớn.

### 13.6 Quy trình sửa lỗi (debug) — tối ưu & chống vòng lặp

1. **Tái hiện** bằng một test thất bại (hoặc lệnh tối thiểu); không đoán. 2. **Đọc lỗi từ trên xuống**, mở _một_ file/dòng liên quan. 3. Nêu **≤ 3 giả thuyết**, kiểm giả thuyết rẻ nhất trước (log có mục tiêu, `git diff`, `git log -p -1 <file>`). 4. **Sửa tối thiểu**, đúng nguyên nhân gốc (không né bằng try/catch, không tắt test). 5. Chạy test hẹp → cổng. 6. **Thêm test hồi quy.** 7. **Chặn vòng lặp:** quá **3 lần sửa không tiến triển** → _dừng_, ghi blocker (triệu chứng, đã thử, giả thuyết còn lại, file liên quan) vào `handoff.md` và báo chủ dự án. 8. Lỗi môi trường (cổng bận, Docker, cache `.next`, lockfile): xử lý theo `docs/runbook.md`; không xóa dữ liệu người dùng; không `--force`/`reset --hard`.
   **Bảng triệu chứng thường gặp** (agent bổ sung dần vào `docs/runbook.md`): hydration mismatch (lang/theme/ngày giờ) · RLS "không thấy dữ liệu" (thiếu policy/`auth.uid()`) · FSRS lệch ngày (tz/clock) · pinyin sai đa âm (thiếu ngữ cảnh) · IME gửi sớm (Enter khi composition) · autoplay audio bị chặn · layout shift do ảnh/font · test flaky do đồng hồ (dùng clock giả).

### 13.7 Mẫu báo cáo cuối task (ngắn)

```
Task: <id> — <tên>
Đã làm: <2–4 dòng>
Bằng chứng: <lệnh + kết quả N/N pass / ảnh / log>
Chưa làm / rủi ro: <thẳng thắn>
Cần anh quyết: <nếu có>
Tệp đã đổi: <danh sách>
Chạy thử: <lệnh hoặc URL local>
```

**13.8 AI không được làm:** tự đổi phạm vi/phase · thêm thư viện lớn không ADR · bịa nguồn/giấy phép/số liệu · tắt test để qua cổng · commit secret · sao chép nội dung có bản quyền · "AI" giả · tự gán `*-reviewed` · báo pass bằng mock cho thứ chạy thật · đổi UI mà không chạy ảnh/axe · báo "xong" khi chưa có bằng chứng · bật billing · thao tác ngoài repo/tài khoản Jiayou · đọc repo cũ (Compass/EnVi).
**13.9 Definition of Done (task):** ☐ đạt tiêu chí task card, không hơn không kém ☐ typecheck/lint/test/content-check xanh + test cho hành vi mới/bug ☐ đủ trạng thái UI (11.6), i18n, a11y ☐ số bước trong ngân sách (friction-log) ☐ **chạy được khi AI tắt** ☐ không tuyên bố thiếu căn cứ ☐ bằng chứng đúng môi trường (local/staging/thiết bị thật ghi đúng nhãn) ☐ docs/ADR/decision-log/ledger/handoff cập nhật. **Một cấp HSK "đầy đủ"** (7.5) · **Toàn dự án "đầy đủ"** = cấp 0–9 + vận hành/quota/riêng tư/backup có bằng chứng + không lỗi chặn. Nhãn phát hành: _prototype · alpha local · beta mời · phát hành phạm vi X_; "đã phát hành" chỉ khi smoke test ở môi trường người dùng thật đạt.
**13.10 Tài liệu quản lý:** `AGENTS.md` · `docs/ledger.md` (yêu cầu→task→trạng thái `todo/in_progress/implemented/verified_local/verified_staging/released/blocked`→bằng chứng→blocker→bước kế) · `docs/decision-log.md` · `docs/handoff.md` · `docs/CONTEXT.md` · `docs/G1-STATE.md` · `docs/PROJECT_MAP.md` · `docs/rules/` · `docs/OPEN_QUESTIONS.md` · `FINAL-HUMAN-TODO.md` · `docs/evidence/` · `docs/adr/` · `docs/runbook.md`. Quyết định chỉ viết một lần rồi dẫn link.

---

## 14. LỘ TRÌNH, CỔNG, PROMPT KHỞI ĐỘNG

### 14.1 Quyết định đã chốt

D1 giữ repo, nhánh `feat/p1-g1`, mã ngoài P1 vào `legacy/` hoặc cờ tắt ✅ · D2 Tailwind đọc token `packages/ui` ✅ · D3 hosting miễn phí (Vercel/Cloudflare) — chờ xác minh điều khoản (R-05) · D4 magic link + khách; **Google hoãn** ✅ · D5 âm thanh TTS nhãn "Giọng máy"/cờ "Chưa có âm thanh" ✅ · D6 xưng hô "Tớ–Cậu" ✅ · D7 chế độ Nhí P5 sau R-04 ✅ · D8 giấy phép nội dung tự soạn tạm "giữ toàn bộ bản quyền" ✅ tạm · D9 AI ≥ 3 nhà cung cấp miễn phí — chờ R-05 · D10 linh vật **Tiểu Long** ✅ · D11 **chỉ online** ✅ · D12 bản sắc **Đèn lồng** ✅ · D13 nội dung tối đa `auto-checked` tới khi có người thật duyệt ✅.

### 14.2 Phương pháp

**Khung xương đi bộ → mở rộng chiều sâu.** Mỗi cổng thêm một hành trình trọn vẹn, kết thúc ở trạng thái phát hành được. Hai luồng song song khi có agent: **chuẩn/học liệu** và **thiết kế/UX**. Học liệu cao cấp tiếp tục trong khi G1–G3 chạy.

### 14.3 Trạng thái thật 01/12/2026 & việc kế tiếp

**G1:** code-complete; `pnpm g1:verify` thoát 0 (15 bước): E2E 8/8 thường + 8/8 AI-off, axe sáng/tối, 54 ảnh, Lighthouse CI 21 lượt/7 route; 14 bài _Thử nghiệm_ (Pinyin 6 + HSK1 ×8), FSRS, tra từ, báo lỗi, magic link, RLS, xuất/xóa (fixture local), app shell offline + `/offline`. **Chưa xác nhận:** CI từ xa, thiết bị thật, âm thanh thật, review người thật, staging. **Phase 1.5:** Đèn lồng + Tiểu Long đã dựng (commit `3dc693e`), còn thay đổi chưa commit (`catalog-learner.tsx`, `experience.css`, `docs/evidence/final/*`). **Chủ dự án còn nợ:** tự kiểm 30 phút · dùng 7 ngày + dogfood-log · duyệt 14 bài (tùy chọn).

| ID       | Làn | Việc                                                                                                                                                                                                      | Qua khi                                                   |
| -------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **F-00** | F   | Sao file này vào gốc repo thay v3.0; đồng bộ `docs/Jiayou-Chinese-Master-Prompt.md` (SHA-256 trùng); cập nhật `AGENTS.md` trỏ đúng tên; decision-log (D11, D12, hợp nhất tài liệu); tạo `docs/CONTEXT.md` | hash khớp; có dòng log                                    |
| **F-01** | F   | Rà `git status`; commit riêng Phase 1.5 + bằng chứng; chạy lại `pnpm g1:verify`                                                                                                                           | cây sạch; exit 0                                          |
| **F-02** | F   | **Đã chạy WaterCrawl** (4 site) → `docs/research/competitors.md`. Còn: tự dùng thử luồng trên điện thoại + đếm bước; Duolingo/Pleco/Hanzii/Du Chinese/Skritter                                            | mỗi app có ≥ 1 luồng nguồn thật; không có học liệu của họ |
| **B-01** | B   | **G1.5:** Hôm nay theo 11.7, lưới cấp có màu + thẻ 4 hoạt động, ô tra từ, rỗng có hành động; ảnh 3 cỡ × sáng/tối; thử 5 giây                                                                              | checklist omotenashi + 11.5; axe sạch                     |
| **C-01** | C   | Planner thuần (6.2) có `policyVersion`+tz, nối `selectContinueActivity`+FSRS, trần ôn dồn                                                                                                                 | test ngày nghỉ/0/10/180/720′, đổi tz, quá tải             |
| **D-01** | D   | R-02: `hsk-facts.yml` `verified` từ PDF CTI + checksum; fixture ranh giới                                                                                                                                 | mỗi dữ kiện có trang/nguồn/hash                           |
| **A-01** | A   | Staging Supabase + Vercel **mới của Jiayou**; test A/B; magic link email thật (chủ cấu hình SMTP)                                                                                                         | RLS pass trên staging                                     |

### 14.4 Phase, phạm vi, cổng (mốc thời gian không ghi cứng; chỉ qua khi đạt cổng)

Mỗi phase: **Phạm vi → Task card chính → Context Pack → DoD (cổng)**.

| Phase                                 | Phạm vi & task chính                                                                                                                                                                                                                                                                                          | Context Pack (đọc) | Cổng / DoD                                                                                                                                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P0 ✔** Nền                          | rules, token, quyết định, fact registry, F-02                                                                                                                                                                                                                                                                 | §0,4,11            | G0: CI xanh · contrast chạy · fact có nguồn · D1–D13 · không tuyên bố thiếu căn cứ                                                                                                                                   |
| **P1 ✔ code** Vòng học lõi            | onboarding, lesson engine, FSRS, tra từ, báo lỗi, đồng bộ                                                                                                                                                                                                                                                     | §6.2–6.3,6.6,9     | **G1:** 8 hành trình xanh (thường+AI-off) · RLS test · bước trong ngân sách · axe sạch · ảnh chuẩn · nội dung ≥ `auto-checked` · **chủ dùng 7 ngày + dogfood-log** (chờ)                                             |
| **P1.5** Bản sắc                      | B-01, Tiểu Long, Hôm nay, lưới cấp                                                                                                                                                                                                                                                                            | §5,11              | **G1.5:** B-01 · checklist omotenashi · thử 5 giây · không thêm tính năng học                                                                                                                                        |
| **P2** Từ vựng sâu + Chữ + Đọc        | **VOC-01…09** (thẻ đầy đủ: ảnh, audio, ví dụ, collocation, Anki-style 7 loại thẻ, "chỗ vướng"→thẻ, xuất/nhập CSV, link-out YouGlish) · **HAN-01…06** (nét, chấm xác định, **tải phiếu PDF**, **luyện gõ**, 30 bộ thủ) · RED (chạm tra) · GRM tra cứu · PRN-01 (nền phát âm, sổ âm hay nhầm) · HSK1 hoàn chỉnh | §6.1,6.4–6.7,6.9,7 | **G2:** nét + dữ liệu có license xác minh · chấm nét có test · thẻ qua kiểm 7.5 · FSRS golden · import/export round-trip · phiếu PDF đúng ô/chữ · AI-off xanh · hiệu năng trong ngân sách                            |
| **P3** Nghe + Nói + AI                | LIS (dictation), Video/Podcast nhúng, **SPK** (Phản xạ, Shadowing, Kể lại 3 câu, kịch bản, **Phòng nói AI** 6.10.2), router AI ≥ 3 nhà cung cấp, benchmark                                                                                                                                                    | §6.8,6.10,8        | **G3:** T1 nhãn "Đo được" đúng nghĩa · mạch ngắt có test · AI-off + hết quota → fallback đúng · bảng nhúng đã kiểm điều khoản · chính sách dữ liệu ghi âm · độc thoại 2–5′ kiểm trên thiết bị thật (ghi rõ nếu chưa) |
| **P4** Thi + ra mắt rộng              | EXAM (HSK1–3, ≥ 1 form duyệt chạy trọn), củng cố, vận hành, **ra mắt theo đợt**                                                                                                                                                                                                                               | §6.18,12           | **G4:** omotenashi đầy đủ · **5–10 người thật** có bằng chứng · Lighthouse đạt · runbook diễn tập · cảnh báo hạn mức · A/B staging · thiết bị thật                                                                   |
| **P5** HSK 2–3 + Nhí + EN             | HSK2–3 đầy đủ, chế độ Nhí (sau R-04), UI tiếng Anh                                                                                                                                                                                                                                                            | §3,10.5            | **G5:** không AI tự do với trẻ · không quảng cáo/liên kết ngoài · đồng ý phụ huynh kiểm được                                                                                                                         |
| **P6** HSK 4–6 + ứng dụng + cộng đồng | track du học/công việc, chủ đề ngành (P14), viết/dịch, COM có điều phối                                                                                                                                                                                                                                       | §6.11,6.17         | **G6:** coverage + đề đủ + rubric · kiểm duyệt cộng đồng · không rò dữ liệu                                                                                                                                          |
| **P7** HSK 7–9                        | can-do 7/8/9, dịch, form chung 5 phần                                                                                                                                                                                                                                                                         | §6.18,7            | **G7:** form đầy đủ · review cao cấp · hồi quy toàn hệ thống · cổng toàn dự án (13.9)                                                                                                                                |

### 14.5 Prompt khởi động một task (dán cho AI; điền `<…>`)

```
Đọc theo thứ tự: AGENTS.md → Jiayou-Chinese-Master-Prompt-Final.md §0, §13 và các mục: <§…> → docs/CONTEXT.md → docs/handoff.md (cuối) → docs/decision-log.md.
Task: <ID> — <tên>. Làn: <A–F>. Allowed paths: <…>. Không đụng ngoài phạm vi.
Trước khi code: nêu kế hoạch 3–7 dòng + tiêu chí hoàn thành đo được.
Làm: test thất bại trước (nếu là logic) → cài đặt nhỏ → test hẹp → thử luồng người học thật (đủ 5 trạng thái, AI-off) → cổng CI.
Luật cứng: không bịa nguồn/số liệu/giấy phép; không tự gán *-reviewed; mock chỉ để test, có nhãn; token có sẵn, i18n, a11y; thiếu dữ liệu → cờ/`needs_verification`, không đoán.
Tiết kiệm token: Grep/Glob + Read theo dòng; không dán log dài (| tail -40); Edit diff nhỏ; quá 3 lần sửa không tiến triển thì dừng và ghi blocker.
Kết thúc: báo cáo theo mẫu 13.7 + cập nhật handoff.md/ledger. Chỉ hỏi tôi khi: secret/billing/production/xóa dữ liệu/đổi phạm vi/cần người thật.
```

**Prompt "Bắt đầu phiên mới"** (khi không biết đang ở đâu): `Đọc docs/CONTEXT.md và cuối docs/handoff.md, chạy git status và pnpm g1:verify (chỉ nếu cần), rồi tóm tắt 5 dòng: đang ở cổng nào, thiếu gì, task kế tiếp theo §14.3. Chưa sửa code.`

---

## 15. HƯỚNG DẪN CHO CHỦ DỰ ÁN

**Dự án trong một trang:** học liệu = món ăn (đúng nguồn, đúng công thức) · lesson engine/SRS = bếp · giao diện = không gian & cách phục vụ · RLS/Auth = khóa cửa · test/CI = đầu bếp trưởng nếm thử · ledger = sổ sách.
**10 câu hỏi sau mỗi task:** (1) người học làm được gì mới? (2) bằng chứng ở đâu? (3) tắt AI thì sao? (4) mất mạng thì sao? (5) đủ trạng thái chưa? (6) có tuyên bố thiếu căn cứ không? (7) bước có trong ngân sách? (8) nội dung nào còn nháp? (9) cái gì chưa test? (10) rollback thế nào?
**Nhịp một mình:** mỗi ngày 15–20′ tự học bằng chính app + 3 dòng dogfood; mỗi cổng 15–30′ kiểm theo danh sách; mỗi tuần xem 5 chỉ số: CI xanh? · lỗi nội dung mở · tỉ lệ `auto-checked`→`owner-reviewed` · E2E pass · hạn mức hạ tầng.
**Việc chỉ bạn làm được (agent chuẩn bị sẵn):** duyệt học liệu (`docs/content-review-packet.md`) · tạo project Supabase/Vercel mới, giữ secret trong env · cấu hình SMTP/sender cho magic link thật · mời giáo viên Việt/người bản xứ · thử iPhone/Android thật · chọn giấy phép nội dung (D8) · cấp key AI nếu muốn · cho phép chạy WaterCrawl/Docker (F-02). Mỗi việc tay phải nêu: vì sao bạn làm, nút nào, điền đâu, dấu hiệu thành công, lỗi thường gặp, cách hoàn tác, agent làm gì trong lúc chờ. **Giữ secret ngoài Markdown, chat, log.**
**Mất phương hướng:** dùng "Prompt bắt đầu phiên mới" (14.5).

---

## PHỤ LỤC

### A. Mẫu task card

```
ID: <P2-VOC-03>
Làn: <A|B|C|D|E|F>
Mục tiêu người học: <họ làm được gì>
Lời hứa phục vụ: <L1..L5> · Nguyên lý sư phạm: <P1..P15>
Bối cảnh: <§ trong file này>
Phạm vi (làm) / Ngoài phạm vi (không làm): <…>
Allowed paths: <…>
Tiêu chí hoàn thành (đo được): <3–6 gạch>
Test bắt buộc: <loại>   Ngân sách bước/hiệu năng: <…>
Bằng chứng cần nộp: <lệnh/ảnh/log>
Rủi ro / điều chưa biết: <…>
Không được tự mở rộng phạm vi.
```

**A.2 Ví dụ — P2-VOC-03 "Thẻ từ đầy đủ"**

```
Làn B/C/D · Lời hứa L4,L5 · P6,P9
Phạm vi: màn thẻ từ 6.1.B (Hán, 🔊 thường/chậm, ảnh nếu có, nghĩa, Hán–Việt, 3 ví dụ có audio, collocation, dễ nhầm, Lưu, Báo lỗi); Ngoài: link-out YouGlish (task VOC-06)
Tiêu chí: thiếu ảnh/audio vẫn hiển thị đủ + nhãn · lưu thẻ ≤ 2 chạm · không layout shift · chạm từ trong câu → tra · axe sạch sáng/tối · 360/768/1280
Test: component, E2E (lưu→ôn), axe, screenshot, fixture từ đa nghĩa
```

**A.3 Phiếu chủ dự án duyệt một thẻ/bài (≤ 3 phút/thẻ):** ☐ đọc to, tự nhiên? ☐ pinyin đúng chữ/dấu/biến điệu? ☐ nghĩa Việt chính xác, không dịch máy cứng? ☐ Hán–Việt đúng, giúp nhớ; có từ giả bạn? ☐ collocation/chunk thật sự hay gặp? ☐ câu hỏi đúng một đáp án, nhiễu hợp lý? ☐ âm thanh/ảnh khớp, license ghi đủ? ☐ không định kiến? Không chắc → `needs_second_opinion`, **không** nâng nhãn.

### B. Mẫu ADR

`ADR-NNN: <tên> · Trạng thái (proposed/accepted/superseded) · Bối cảnh · Quyết định · Phương án đã xét (≥ 2) · Hệ quả · Giấy phép/kích thước/người bảo trì · Rollback.`

### C. Thuật ngữ

**Task card** thẻ việc · **ADR** bản ghi quyết định kiến trúc · **RLS** bảo mật cấp dòng · **FSRS** ôn cách quãng · **Hán–Việt** âm đọc Hán trong tiếng Việt · **Collocation** cụm đi cùng nhau · **Chunk** khuôn câu dùng nguyên khối · **Cloze** điền chỗ trống · **Shadowing** nghe và nói theo ngay · **Vòng Jiayou** input→output→chỗ vướng→thẻ→ôn→dùng lại · **Friction budget** ngân sách số bước · **AI-off** chế độ mọi AI tắt · **Context Pack** bộ mục tối thiểu cho một task · **CTI/CLEC** đơn vị tổ chức HSK · **GF 0025–2021** chuẩn năng lực tiếng Trung quốc tế.

---

**Bắt đầu: F-00 → F-01 → F-02 → B-01 (G1.5) → P2. Sau mỗi task: cập nhật ledger + handoff, chạy cổng kiểm chứng, ghi bằng chứng, báo cáo theo 13.7, rồi làm task kế tiếp đủ điều kiện.**
