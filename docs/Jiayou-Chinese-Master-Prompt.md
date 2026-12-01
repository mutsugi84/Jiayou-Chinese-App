# JIAYOU CHINESE (加油) — MASTER PROMPT

> **Phiên bản:** 3.0 · **Ngày:** 30/11/2026 · **Ngôn ngữ:** tiếng Việt · **Thay thế:** `Jiayou-Chinese-Master-Prompt-SDLC.md` (v1.0) và `JIAYOU-UIUX-MASTER.md`. Hai file cũ chuyển vào `docs/_archive/`, không dùng làm nguồn sự thật nữa.
> **Chủ dự án:** PhongNT (IRTECH VN), làm một mình, không có giáo viên thật, không có tester/UAT thật.
> **Đọc file này như thế nào:** Phần 0 → 3 là "dự án này là gì và vì sao". Phần 4 → 9 là "sản phẩm trông và hoạt động ra sao". Phần 10 → 13 là "luật khi làm" (code, giao diện, test). Phần 14 → 16 là "làm theo thứ tự nào" và "chủ dự án kiểm tra bằng cách nào". Phụ lục là mẫu dùng lại.

---

## 0. QUY ƯỚC DÙNG FILE (đọc trước khi làm bất cứ việc gì)

### 0.1 Với AI agent

1. File này là **nguồn sự thật duy nhất** về sản phẩm và quy tắc. Nếu code, tài liệu cũ hoặc trí nhớ của bạn mâu thuẫn với file này, **file này thắng**; ghi mâu thuẫn vào `docs/decision-log.md` rồi hỏi chủ dự án nếu nó làm đổi phạm vi.
2. **Mỗi lần chỉ làm một task** theo Phụ lục B (task card). Không tự mở rộng phạm vi. Không "tiện tay" sửa thứ khác.
3. **Không bịa.** Không bịa số liệu, nguồn, giấy phép, giáo viên, người dùng, điểm số, tính năng "AI" không có thật. Điều chưa biết ghi `needs_verification` và nói thẳng.
4. **Xong = đạt Definition of Done** (mục 13.8), không phải "code chạy được trên máy tôi".
5. Khi phải chọn giữa "nhanh" và "đúng với người học", chọn **đúng với người học**; khi phải chọn giữa "đẹp" và "dùng được", chọn **dùng được rồi làm cho đẹp**.
6. Trả lời chủ dự án bằng tiếng Việt, ngắn, nói rõ: đã làm gì, bằng chứng (lệnh/ảnh chụp/kết quả test), còn thiếu gì, cần chủ dự án quyết gì.

### 0.2 Với chủ dự án

- Bạn không cần đọc hết file dài này. Đọc **Phần 1, 3, 14 và 15** là nắm được dự án. Phần 15 cho biết mỗi phase bạn cần kiểm tra gì trong 15–30 phút.
- Mọi quyết định lớn nằm ở **bảng quyết định (mục 14.1)**. Muốn đổi hướng thì sửa ở đó, AI sẽ làm theo.

### 0.3 Thứ bậc nguồn sự thật (khi mâu thuẫn, số nhỏ thắng)

1. Quyết định bằng văn bản của chủ dự án (`docs/decision-log.md`).
2. File này.
3. ADR trong `docs/adr/`.
4. Tài liệu chính thức của bên thứ ba (đề thi/chuẩn HSK do CTI công bố, tài liệu của Supabase, Next.js…). Chỉ tin khi đã mở nguồn gốc.
5. Code hiện có. Code là **bằng chứng về hiện trạng**, không phải bằng chứng về điều đúng.
6. Trí nhớ/kiến thức của AI. Thấp nhất, luôn phải gắn nhãn nếu dùng làm dữ kiện.

### 0.4 Về nghiên cứu đối thủ trong file này

Phiên soạn file này **không truy cập được web** (công cụ tìm kiếm bị chặn; trang `baolingo.app` hiển thị bằng JavaScript nên chỉ đọc được phần tiêu đề: "Streak, nhiệm vụ và tiến độ học tiếng Trung mỗi ngày", do PARROTO COMPANY LIMITED, có quảng cáo). Vì vậy mục 4 viết từ **kiến thức đã biết của một người dùng/nhà nghiên cứu sản phẩm**, mỗi nhận định đều ở mức "cần xác minh" cho tới khi nhiệm vụ **R-01 (Phase 0)** hoàn thành: agent dùng trình duyệt thật, đi qua từng app theo giao thức ở Phụ lục F, điền bảng, chủ dự án duyệt. **Không dùng dữ liệu/nội dung của đối thủ**, chỉ học cách họ thiết kế luồng, chức năng, giao diện.

---

## 1. TẦM NHÌN & ĐỊNH NGHĨA "GIÁ TRỊ THẬT"

### 1.1 Một câu

> **Jiayou là người bạn kiên nhẫn giúp người Việt học tiếng Trung từ số 0, miễn phí, nói thật về tiến bộ của bạn, và luôn học được kể cả khi AI hay mạng của chúng tôi trục trặc.**

加油 (jiāyóu) nghĩa đen là "thêm dầu", nghĩa thật là "cố lên". Tên sản phẩm là lời hứa về thái độ: **luôn đứng cạnh người học, không phán xét**.

### 1.2 Năm lời hứa (mọi tính năng phải phục vụ ít nhất một lời hứa, nếu không thì không làm)

| #   | Lời hứa                  | Nghĩa là trong sản phẩm                                                                                                                                                               |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L1  | **Thật**                 | Không điểm số ngẫu nhiên, không "AI" giả, không cam kết "đạt HSK X sau Y ngày". Mọi con số có nguồn: _Đo được_ / _Tự đánh giá_ / _AI nhận xét_ / _Chưa đủ dữ liệu_.                   |
| L2  | **Miễn phí thật**        | Không paywall, không "dùng thử 7 ngày", không giới hạn tim/năng lượng để ép trả tiền. Chi phí vận hành nằm trong ngân sách 0đ (mục 8.6).                                              |
| L3  | **Luôn học được**        | AI là phần _thêm_, không phải xương sống. Lõi bài học, ôn tập, tra từ, luyện chữ chạy bằng quy tắc xác định (deterministic) và nội dung đã soạn sẵn.                                  |
| L4  | **Hiểu người Việt**      | Tận dụng Hán–Việt, so sánh với tiếng Việt, cảnh báo lỗi mà người Việt hay mắc (ví dụ nhầm thanh, bỏ qua lượng từ, dùng trật tự từ kiểu Việt). Đây là lợi thế mà app quốc tế không có. |
| L5  | **Tận tâm (omotenashi)** | Dự đoán nhu cầu trước khi người học nói ra; không có ngõ cụt; lỗi cũng được xin lỗi kèm đường ra; không bao giờ làm người học thấy mình dở.                                           |

### 1.3 "Giá trị thật" được đo bằng gì (và không đo bằng gì)

**Đo:**

- Người học **làm được điều gì mới** sau 7/30/90 ngày: đọc được bao nhiêu chữ không pinyin, nghe hiểu câu dài bao nhiêu, nói được tình huống nào. Lấy từ bài kiểm tra do hệ thống chấm xác định được, hiển thị kèm nhãn nguồn.
- **Thời gian tới "khoảnh khắc ồ" đầu tiên** (hiểu và đọc được câu đầu tiên bằng chữ Hán): mục tiêu ≤ 90 giây từ lúc mở app lần đầu, không cần tài khoản.
- **Tỉ lệ quay lại D7/D30** và **tỉ lệ hoàn thành một phiên ôn tập** (ghi nhận bằng analytics ẩn danh, mục 10.7).
- **Độ chính xác của nội dung:** số lỗi nội dung người dùng báo / 1.000 lượt học; thời gian sửa.

**Không đo (hoặc không phô trương):**

- Số "người dùng đã học", số "giờ học" nếu chưa có thật. Số liệu giả là cách nhanh nhất để mất lòng tin.
- Streak như một cây roi. Streak chỉ là gương soi, không phải hình phạt (mục 5.5).
- "Điểm HSK dự đoán" nếu không có bài thi mô phỏng được hiệu chuẩn bằng dữ liệu thật. Cho tới lúc đó chỉ gọi là **"Ước lượng thô, chưa hiệu chuẩn"** hoặc không hiển thị.

### 1.4 Bảy điều dự án **không bao giờ** làm (anti-hype)

1. Không hứa kết quả ("HSK 4 trong 90 ngày", "nói như người bản xứ").
2. Không nói có giáo viên/chuyên gia duyệt nếu chưa có người thật duyệt. Dùng nhãn trạng thái nội dung ở mục 7.5.
3. Không hiển thị điểm/độ chính xác phát âm nếu không đo được. Nếu chỉ có AI nhận xét, ghi rõ là nhận xét.
4. Không dùng dark pattern: đếm ngược giả, "chỉ còn 3 suất", làm người học thấy tội lỗi khi nghỉ, nút từ chối giấu đi.
5. Không bán/chia sẻ dữ liệu học tập; không đưa thông tin cá nhân vào prompt của AI.
6. Không sao chép nội dung, hình ảnh, âm thanh của đối thủ hoặc sách có bản quyền.
7. Không công bố tính năng chưa chạy được ("sắp có" cũng phải gắn feature flag và ghi rõ chưa có).

### 1.5 Ba câu hỏi kiểm tra mọi tính năng mới

1. Một người học thật, có 10 phút trên xe buýt, có **làm được điều gì hơn** nhờ tính năng này?
2. Nó có **nói thật** về những gì nó biết và không biết không?
3. Nếu AI/mạng/nhà cung cấp bên thứ ba hỏng, người học có **vẫn đi tiếp được** không?

---

## 2. NGƯỜI HỌC & NHU CẦU THẬT

Ưu tiên thiết kế: **người trẻ 15–30 tuổi** dùng điện thoại là chính. Các nhóm khác được phục vụ bằng _chế độ/lộ trình/giọng điệu_ chứ không làm sản phẩm khác.

| Nhóm                                        | Họ cần gì (JTBD)                                            | Sản phẩm đáp ứng bằng                                                                                                                                           | Điều cấm với nhóm này                                |
| ------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Người trẻ / sinh viên (trọng tâm)**       | Học vui, nhanh thấy tiến bộ, chia sẻ được, thi HSK/điểm cao | Lộ trình HSK, phiên 5–10 phút, hiệu ứng chữ tượng hình, thử thách cuối tuần, thẻ chia sẻ                                                                        | Văn phong sách giáo khoa khô, bài quá dài            |
| **Người đi làm**                            | Giao tiếp công việc, email, gặp đối tác, ít thời gian       | Lộ trình theo ngữ cảnh (văn phòng, đàm phán, nhà máy, xuất nhập khẩu), phiên 5 phút, nhắc nhẹ giờ họ chọn                                                       | Ép streak, thông báo dồn dập                         |
| **Du học / thi chứng chỉ**                  | Nền tảng HSK 4–6+, viết luận, nghe giảng                    | Trung tâm thi (mục 6.8), từ vựng học thuật, ghi chú ngữ pháp                                                                                                    | Hứa điểm số                                          |
| **Ưu tiên nói/giao tiếp**                   | Nói được ngay, không sợ mắc lỗi                             | **Speaking Gym** (mục 6.6), tình huống thực tế, phát âm thanh điệu                                                                                              | Chấm điểm nghiêm khắc, làm họ mất tự tin             |
| **Trẻ em (có phụ huynh)**                   | Học qua chơi, an toàn                                       | **Chế độ Nhí:** màu sáng, chữ lớn, nhân vật, không quảng cáo, không chat, không thu thập thông tin cá nhân ngoài mức tối thiểu, cần phụ huynh đồng ý (mục 10.6) | Bảng xếp hạng công khai, tên thật, liên kết ra ngoài |
| **Người lớn tuổi / học chậm**               | Chữ to, ít thao tác, không áp lực                           | Cỡ chữ 100–150%, tương phản cao, tốc độ nói chậm, không giới hạn thời gian                                                                                      | Hoạt ảnh nhanh, UI dày đặc                           |
| **Gốc Hoa / biết nghe nhưng chưa biết đọc** | Nối âm đã biết với chữ                                      | Lộ trình "nghe được – đọc chưa", bài đọc theo cấp                                                                                                               | Dạy lại từ đầu                                       |

**Nguyên tắc chọn chế độ:** lần đầu hỏi một câu duy nhất "Cậu muốn học vì…?" (4–5 lựa chọn, có "Chưa biết, cứ thử đã") và **không bao giờ chặn** nếu bỏ qua. Mọi lựa chọn đổi được trong Cài đặt.

---

## 3. LỢI THẾ CẠNH TRANH (MOAT) — NHỮNG GÌ JIAYOU LÀM KHÁC

Chỉ chọn **những thứ đối thủ lớn khó hoặc không muốn làm**. Không cạnh tranh về số lượng nội dung hay khoản đầu tư.

| #   | Lợi thế                                          | Vì sao khó bị sao chép                               | Cách chứng minh bằng sản phẩm                                                                                                                                                   |
| --- | ------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | **Cầu nối Hán–Việt**                             | Cần đội am hiểu tiếng Việt. App quốc tế hiếm làm.    | Mỗi chữ/từ có "Âm Hán Việt" và "họ hàng trong tiếng Việt" (學 → _học_, 國 → _quốc_). Cảnh báo "từ giả bạn" (false friends).                                                     |
| M2  | **Chữ tượng hình sống động**                     | Cần dữ liệu nét/nguồn gốc chuẩn và thiết kế hoạt ảnh | Chữ 日 月 山 人… "biến hình" từ hình vẽ cổ thành chữ hiện đại; kể chuyện ngắn 1–2 câu. Mnemonics theo kiểu "radical → ý nghĩa" (học từ WaniKani nhưng viết lại cho tiếng Việt). |
| M3  | **Nói thật về tiến bộ**                          | Đối thủ có động cơ khoe số liệu                      | Bảng "Bạn đã làm được gì" với nhãn nguồn dữ liệu; không điểm phát âm giả.                                                                                                       |
| M4  | **Luôn học được dù AI hỏng**                     | Phải thiết kế từ đầu, không thể vá sau               | Hệ thống AI nhiều tầng (mục 8) và kiểm thử "tắt hết AI" bắt buộc ở mỗi phase.                                                                                                   |
| M5  | **Omotenashi**                                   | Là văn hóa làm sản phẩm, không phải tính năng        | Bộ quy tắc ở mục 5, kiểm tra bằng checklist trước mỗi phát hành.                                                                                                                |
| M6  | **Văn hóa gắn với ngôn ngữ**                     | Cần thời gian chọn lọc, viết tay                     | "Một phút văn hóa" sau mỗi bài: tục ngữ, lễ tết, cách xưng hô, kiêng kỵ; không rập khuôn, không du lịch hóa.                                                                    |
| M7  | **Miễn phí không điều kiện + minh bạch chi phí** | Đối thủ cần doanh thu                                | Trang "Jiayou vận hành thế nào và tốn bao nhiêu" (mục 8.6), công khai nguồn học liệu và giấy phép.                                                                              |

**Không phải lợi thế (đừng tự lừa mình):** số từ vựng nhiều, giao diện đẹp (cần nhưng ai cũng đẹp), "AI thông minh", gamification (ai cũng có). Chúng là _điều kiện cần_, không phải lý do để người học ở lại.

---

## 4. BÀI HỌC TỪ ĐỐI THỦ & TỐI ƯU LUỒNG

> Mọi dòng trong mục này ở trạng thái **needs_verification** cho đến khi R-01 hoàn tất (xem 0.4 và Phụ lục F). Mục đích: học **cách thiết kế**, không lấy **nội dung**.

### 4.1 Bảng học hỏi (đã biết → rủi ro → Jiayou làm)

| Nguồn                                                                            | Điểm đáng học                                                                                            | Điểm yếu/rủi ro cần tránh                                                                                     | Jiayou làm                                                                                                                       |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Duolingo**                                                                     | Bài ngắn, vòng lặp nhanh; phản hồi tức thì; streak, nhiệm vụ ngày/tuần, bảng xếp hạng; lộ trình đơn giản | Tim/năng lượng chặn học; lo âu streak; câu dịch đôi khi thiếu tự nhiên; luyện viết chữ Hán và thanh điệu mỏng | Giữ vòng lặp ngắn và nhiệm vụ nhẹ; **bỏ tim chặn**; streak có "ngày nghỉ được phép"; chữ Hán và thanh điệu là bài riêng đầu tiên |
| **HelloChinese**                                                                 | Lộ trình bám HSK; nhận dạng giọng nói có gợi ý thanh điệu; luyện thứ tự nét; nhân vật dễ thương          | Giới hạn bản miễn phí; nội dung cao cấp ít                                                                    | Học cách phản hồi từng âm tiết; **chỉ báo "đo được" khi có đo thật** (mục 6.6)                                                   |
| **Baolingo**                                                                     | (Chỉ biết từ tiêu đề trang) streak, nhiệm vụ, tiến độ cho người Việt học tiếng Trung; có quảng cáo       | Chưa xác minh                                                                                                 | R-01: đi qua toàn bộ luồng, ghi số bước; **không quảng cáo**, nhất là chế độ Nhí                                                 |
| **PandaBoo**                                                                     | _(Không có đủ thông tin chắc chắn trong bộ nhớ)_                                                         | Chưa xác minh                                                                                                 | R-01 xác định đây là app gì, tính năng nào đáng học                                                                              |
| **Pleco**                                                                        | Tra từ cực nhanh; nhập tay; OCR; thẻ ôn SRS; từ điển có ví dụ; dùng trong đời thực                       | Giao diện cũ; là công cụ tra, không phải khóa học; nhiều tiện ích trả phí                                     | Màn tra từ ≤ 2 chạm; "chạm vào chữ trong bài để tra"; đồng bộ từ đã tra vào thẻ ôn                                               |
| **Hanzii** (và từ điển tiếng Việt khác)                                          | Giải nghĩa tiếng Việt, Hán–Việt, mẹo nhớ                                                                 | Chưa xác minh chất lượng nội dung                                                                             | Tích hợp Hán–Việt là lõi (M1); nguồn dữ liệu có giấy phép rõ                                                                     |
| **Skritter**                                                                     | Luyện viết chữ có SRS và phản hồi nét                                                                    | Trả phí; hơi nặng                                                                                             | Luyện viết là phần của vòng ôn tập, **không** là mô-đun tách biệt khó vào                                                        |
| **WaniKani / Bunpro / Mochi / Anki**                                             | Mnemonic theo bộ thủ; SRS; thẻ tự soạn                                                                   | WaniKani cứng nhắc, hơi khô; Anki khó cho người mới                                                           | Mnemonic tiếng Việt, SRS (ts-fsrs) ẩn sau giao diện đơn giản; **không bắt người mới hiểu SRS**                                   |
| **Speak / ELSA**                                                                 | Luyện nói với AI, phản hồi phát âm                                                                       | Phụ thuộc AI trả phí; chấm điểm đôi khi mờ                                                                    | Chỉ hứa thứ đo được; AI nhận xét có nhãn; vẫn luyện được khi AI tắt (nghe–nhại–so đường cao độ)                                  |
| **Du Chinese / The Chairman's Bao**                                              | Bài đọc phân cấp, bấm vào chữ tra ngay, có audio                                                         | Phần lớn trả phí                                                                                              | Bài đọc phân cấp tự soạn/có giấy phép; chạm là tra; chế độ nghe theo từng câu                                                    |
| **Busuu / LingoDeer / Memrise**                                                  | Cộng đồng sửa bài; bài ngữ pháp rõ; video người bản xứ                                                   | Cần cộng đồng đủ lớn mới tốt                                                                                  | Để Phase 6; trước đó dùng "báo lỗi nội dung" thay cho sửa bài của cộng đồng                                                      |
| **Ứng dụng Nhật/Anh (Kanji Study, Lingodeer Japanese, LingQ, Language Reactor)** | Hiệu ứng chữ tượng hình; đọc/nghe với phụ đề tương tác                                                   | —                                                                                                             | Phụ đề tương tác cho video/podcast (nhúng hợp pháp, mục 7.4)                                                                     |

### 4.2 Nguyên lý tối ưu "số bước" (Friction Budget)

Mỗi luồng quan trọng có **ngân sách bước tối đa**. Một bước = một lần người dùng phải **quyết định hoặc thao tác có chủ ý** (cuộn xem không tính). Nếu luồng vượt ngân sách, phải bỏ bớt hoặc gộp bước; nếu bước nào **không ảnh hưởng** đến kết quả, bỏ nó.

| Luồng                                        | Ngân sách                                                                                        | Ghi chú tối ưu                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Mở app lần đầu → hoàn thành câu hỏi đầu tiên | ≤ **3 bước**, ≤ 90 giây, **không cần tài khoản**                                                 | Khách (guest) học ngay; mời tạo tài khoản sau khi có thành quả đầu tiên      |
| Onboarding                                   | ≤ **5 màn**: Tên gọi → Mục tiêu → Trình độ (có "bắt đầu từ số 0") → Thời gian mỗi ngày → Bắt đầu | Mọi màn có "Bỏ qua"; đặt mặc định thông minh                                 |
| Bắt đầu một bài mới (đã đăng nhập)           | **1 chạm** từ màn Học                                                                            | Nút "Tiếp tục" luôn tới đúng chỗ dừng                                        |
| Bắt đầu phiên ôn tập                         | **1 chạm**                                                                                       | Nút ôn nổi bật nhất trên Trang chủ khi có thẻ đến hạn                        |
| Một câu hỏi (trả lời → phản hồi → tiếp)      | **2 chạm**                                                                                       | Tự động chuyển nếu đúng sau ≤ 1,2 s; sai thì giải thích ngắn rồi chạm "Tiếp" |
| Tra từ                                       | ≤ **2 chạm**                                                                                     | Từ bất kỳ chữ nào đang hiển thị                                              |
| Đăng ký/đăng nhập                            | ≤ **3 bước**                                                                                     | Email magic link hoặc Google; không bắt đặt mật khẩu mạnh phức tạp           |
| Chuyển lộ trình/mục tiêu                     | ≤ **3 chạm**                                                                                     | Trong Cài đặt                                                                |
| Báo lỗi nội dung                             | ≤ **2 chạm**                                                                                     | Nút cờ cố định trên mọi thẻ                                                  |

**Cách kiểm tra:** với mỗi luồng, quay màn hình, đếm số chạm, ghi vào `docs/friction-log.md`. Vượt ngân sách = lỗi thiết kế, xử lý như bug.

### 4.3 Câu hỏi cần trả lời khi đi audit một tính năng của đối thủ (dùng trong R-01)

1. Mục tiêu thật của tính năng với người học là gì?
2. Họ dùng bao nhiêu bước? Bước nào **thừa** (không đổi kết quả)? Bước nào **thiếu** (người dùng bối rối, không biết đang ở đâu, không biết làm gì tiếp)?
3. Phản hồi có **nhanh, rõ, và nói thật** không?
4. Khi thất bại (sai, mất mạng, hết quota) thì chuyện gì xảy ra?
5. Có dark pattern không?
6. Jiayou làm **ít hơn nhưng tốt hơn** được không?

---

## 5. THIẾT KẾ CẢM XÚC & TẬN TÂM (OMOTENASHI)

### 5.1 Nguyên tắc

Omotenashi là phục vụ bằng cách **đoán trước điều khách cần, không đợi khách yêu cầu, và không mong được đền đáp**. Trong sản phẩm số điều đó nghĩa là:

- **Nhớ:** quay lại là thấy đúng chỗ dừng, không phải tìm.
- **Đoán:** gợi ý việc tiếp theo hợp lý nhất, nhưng **luôn cho lối thoát**.
- **Khiêm nhường:** khi sai là lỗi của hệ thống, xin lỗi bằng một câu và đưa **đường đi tiếp**.
- **Không làm phiền:** thông báo ít, đúng giờ người học chọn.
- **Chăm chút nhỏ nhất:** khoảng cách 1px, đường cong chuyển động, một từ trong câu thông báo.

### 5.2 Màn hỏi tên gọi (bắt buộc)

Sau đăng nhập (hoặc sau câu hỏi đầu tiên với khách), màn đầu tiên hỏi:

> **"Tớ nên gọi cậu là gì nhỉ?"**
> [ô nhập: tên/biệt danh] · gợi ý nhỏ: "Tên thật, biệt danh hay gì cũng được nhé."

Quy tắc:

- Độ dài 1–24 ký tự, cho phép chữ cái Unicode (kể cả tiếng Việt, Hán, Nhật), số, khoảng trắng, dấu gạch. **Lọc/escape** khi hiển thị (chống XSS), từ chối chuỗi chỉ gồm ký tự điều khiển.
- Cho chọn **cách xưng hô** (mặc định "Tớ – Cậu"): _Tớ–Cậu_, _Mình–Bạn_, _Em–Anh/Chị_ (hệ thống gọi người học là anh/chị/bạn), _Tôi–Bạn_ (trang trọng), _Tự nhiên_ (tránh đại từ). Lưu `address_style` trong hồ sơ.
- Chế độ Nhí dùng "Mình – Bạn nhỏ" hoặc tên + "ơi".

**Lời chào mẫu (Mutsugi):**

> **"Chào Mutsugi! Tớ chúc cậu thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!"**

Lời chào có **biến thể theo thời điểm** (sáng/trưa/tối, quay lại sau nghỉ, đạt mốc), lưu trong `content/copy/greetings.vi.json` (xem Phụ lục D), chọn **xác định theo ngày** (không random hoàn toàn) để tránh lặp ngày này qua ngày khác mà vẫn kiểm thử được.

### 5.3 Vi mô tả (microcopy) — giọng điệu

- **Ấm, gần gũi, trong sáng**, không lên giọng dạy đời, không hoa mỹ quá mức. Một câu ngắn hơn hai câu.
- **Khen cụ thể** ("Cậu đã nhận ra thanh 3 đúng 4/5 lần") thay vì khen chung ("Tuyệt vời!").
- **Sai** → "Gần đúng rồi! Thanh này nghe cao hơn một chút." (không "Sai!", không biểu tượng đỏ chói).
- **Lỗi hệ thống** → "Xin lỗi cậu, phần này đang trục trặc. Cậu có thể [ôn bài đã học] trong lúc tớ sửa."
- **Mọi chuỗi chữ** nằm trong tệp i18n, không hard-code. Chế độ Nhí có bộ chuỗi riêng.

### 5.4 Khoảnh khắc đáng nhớ (làm kỹ, ít mà sâu)

| Khoảnh khắc               | Thiết kế                                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Bài học đầu tiên**      | Chữ **人** hiện từ nét vẽ người đứng, "biến hình" thành chữ, kèm âm _rén_ và Hán–Việt _nhân_. Một câu: "Người Trung Hoa cũng vẽ người như cậu vẽ người que vậy." |
| **Chữ tượng hình**        | Hoạt ảnh biến hình có thể **tắt** (giảm chuyển động); luôn có phiên bản tĩnh.                                                                                    |
| **Mỗi bài xong**          | "Một phút văn hóa" (1–3 câu + 1 ảnh/âm thanh), có nút "Bỏ qua" và nút báo lỗi.                                                                                   |
| **Mốc 100 chữ/ 500 từ**   | Màn chúc mừng khiêm tốn, kèm câu tục ngữ liên quan; thẻ chia sẻ tạo bằng client, không có dữ liệu cá nhân ngoài tên gọi.                                         |
| **Quay lại sau nghỉ dài** | "Chào mừng cậu quay lại. Mình ôn nhẹ 5 thẻ trước nhé?" — **không nhắc** số ngày bỏ lỡ.                                                                           |
| **Ngày lễ**               | Tết Nguyên Đán, Trung Thu, Thanh minh… một lời chúc bằng tiếng Trung + giải nghĩa (đã kiểm chứng ngày tháng, không đoán).                                        |
| **Lời chào cuối ngày**    | "Hôm nay thế là đủ rồi. Ngủ ngon nhé, hẹn gặp lại." (tắt được)                                                                                                   |

### 5.5 Streak, nhiệm vụ, phần thưởng — nhẹ và không tội lỗi

- Streak = **số ngày có học**, có **"ngày nghỉ được phép"** (mỗi tuần tự động 1–2 ngày, người học chỉnh được). Mất streak không hiện màn hình khóc lóc; chỉ lặng lẽ bắt đầu lại, kèm "Chuỗi dài nhất của cậu: N ngày".
- Nhiệm vụ ngày: tối đa **3**, hoàn thành bằng việc học thật (không nhiệm vụ "mở app").
- Phần thưởng cosmetic (huy hiệu, chủ đề màu), **không** liên quan tiền.
- Không bảng xếp hạng công khai mặc định; nếu có, chỉ "bạn bè đã chọn" và tắt được.

### 5.6 Chăm chút đến từng pixel (pixel-perfect)

- Lưới **4px**, khoảng cách theo token (mục 11). Không giá trị tuỳ tiện.
- **Zoom 400% + 200% + thu nhỏ 50%** khi duyệt; kiểm tra căn lề chữ Hán – pinyin – tiếng Việt cùng dòng.
- Kiểm tra tiếng Việt có dấu chồng (ệ, ữ, ặ…) không bị cắt ở `line-height` thấp.
- Chụp ảnh so sánh (visual regression) cho các trang chính ở 3 kích thước (mục 12.5). Sai lệch > 0,1% khi không có chủ ý = lỗi.
- Mỗi trang phải có đủ trạng thái: **đang tải, rỗng, lỗi, thành công, mất mạng** (mục 11.7).

### 5.7 Checklist omotenashi trước mỗi phát hành (bắt buộc)

- [ ] Có "Tiếp tục" đúng chỗ dừng.
- [ ] Không có ngõ cụt: mọi lỗi có ít nhất một hành động tiếp theo.
- [ ] Không có từ ngữ làm người học thấy mình dở.
- [ ] Không bắt đăng ký trước khi họ thấy giá trị.
- [ ] Mọi hoạt ảnh có thể tắt; có phiên bản tĩnh.
- [ ] Thông báo tuân thủ giờ yên tĩnh.
- [ ] Có đường báo lỗi nội dung từ mọi thẻ.

---

## 6. PHẠM VI SẢN PHẨM & CHỨC NĂNG

### 6.1 Quyết định phạm vi hiện tại

- **Chỉ học trực tuyến.** Không có tải bài/khóa học về học ngoại tuyến. Cờ `offline_learning` luôn **tắt** và nằm trong danh sách "chưa làm" (mục 14.3). Lý do: giảm độ phức tạp đồng bộ, bản quyền nội dung, và vì AI/nội dung cần được cập nhật chính xác.
- **Hành vi khi mất mạng** _không phải tính năng offline_, mà là **lòng tốt tối thiểu**:
  1. Giữ câu trả lời của phiên hiện tại trong bộ nhớ trình duyệt (tối đa vài phút/một phiên), hiển thị "Mất kết nối, tớ giữ giúp cậu phần vừa làm."
  2. Tự gửi lại khi có mạng; nếu quá hạn, hỏi người học có muốn bỏ.
  3. Trang "Đang ngoại tuyến" nhẹ, giải thích và có nút "Thử lại".
  4. Service worker chỉ phục vụ **khung ứng dụng (app shell) cho PWA** và trang ngoại tuyến, **không** cache nội dung bài học.
- **Đa nền tảng:** web responsive + PWA cài được. Không làm app native ở giai đoạn này.
- **Ngôn ngữ giao diện:** tiếng Việt (chính), tiếng Anh (phụ, Phase 5+).

### 6.2 Bản đồ mô-đun

```
Trang chủ ─ Học (lộ trình) ─ Ôn tập (SRS) ─ Luyện (Chữ/Phát âm/Nói) ─ Khám phá (Đọc/Nghe/Video) ─ Tôi (Tiến bộ/Cài đặt)
                │                │                │                         │
                └── Từ điển & Tra nhanh (xuyên suốt: chạm chữ nào cũng tra được) ──┘
```

| Mô-đun                              | Mô tả ngắn                                                   | Phase |
| ----------------------------------- | ------------------------------------------------------------ | ----- |
| Onboarding + tên gọi                | Mục 5.2, 4.2                                                 | P1    |
| Lộ trình học (Path)                 | Cấp độ → Chặng → Bài → Thẻ; bắt đầu từ "Chưa biết gì"        | P1    |
| Ôn tập SRS                          | ts-fsrs; mỗi thẻ có chữ/pinyin/nghĩa/Hán–Việt/ví dụ/âm thanh | P1    |
| Bộ luyện Pinyin & thanh điệu        | Nghe–phân biệt–nhại; mini-game thanh 1–4, nhẹ                | P1    |
| Từ điển & Tra nhanh                 | CC-CEDICT + Hán–Việt; chạm chữ để tra                        | P1–P2 |
| Luyện viết chữ Hán                  | Thứ tự nét, vẽ tay, SRS viết                                 | P2    |
| Đọc phân cấp                        | Bài đọc, chạm tra, audio, thử thách hiểu                     | P2    |
| Nghe/Podcast/Video                  | Nhúng hợp pháp, phụ đề tương tác, nghe theo câu              | P3    |
| Speaking Gym                        | Mục 6.6                                                      | P3    |
| Trung tâm thi                       | Mục 6.8                                                      | P4    |
| Tiến bộ & hồ sơ                     | "Bạn đã làm được gì" có nhãn nguồn                           | P1→P4 |
| Chế độ Nhí / phụ huynh              | Mục 2, 10.6                                                  | P5    |
| Cộng đồng nhẹ (chia sẻ thẻ, bạn bè) | Tùy chọn, tắt mặc định                                       | P6    |

### 6.3 Vòng học một bài (lesson loop)

1. **Giới thiệu 1–2 điều mới** (chữ hoặc từ hoặc mẫu câu) kèm chuyện nhớ/Hán–Việt.
2. **Nhận biết** (chọn đúng) → **Gợi nhớ** (gõ pinyin hoặc chọn chữ) → **Nghe** → **Dùng trong câu**.
3. **Củng cố:** các thẻ vừa sai quay lại cuối bài (không quá 2 lần).
4. **Kết thúc:** tóm tắt "Cậu vừa học được…", một phút văn hóa, nút "Học tiếp / Nghỉ".

Mỗi bài **5–8 phút**, 8–16 tương tác. Không quá 3 loại câu hỏi mới trong một bài. Không có câu hỏi "bẫy". Mọi câu hỏi phải có đáp án xác định, kiểm tra bằng bộ kiểm tra nội dung (mục 7.6).

### 6.4 Pinyin & thanh điệu

- Hiển thị pinyin có dấu; tuỳ chọn tô màu thanh (có chế độ mù màu: dùng hình dạng đường cong cùng màu).
- Bài "Thanh điệu cho người Việt": so sánh với 6 thanh của tiếng Việt, nêu rõ chỗ giống/khác, **không** nói "tiếng Việt giống hệt".
- Mini-game phân biệt cặp tối thiểu (mā/má/mǎ/mà) với âm thanh **chuẩn đã chuẩn bị sẵn** (không TTS chưa kiểm).

### 6.5 Luyện viết chữ Hán

- Dữ liệu nét có giấy phép rõ (mục 7.3). Thứ tự nét hiển thị bằng hoạt ảnh, người học vẽ theo; chấm nét bằng thuật toán xác định (độ gần đường chuẩn), **không** dùng AI.
- Luôn có chế độ "xem – vẽ theo – tự vẽ" và gợi ý khi vẽ sai quá hai lần.

### 6.6 Speaking Gym (nói, nhưng nói thật)

Ba tầng, từ **chắc chắn** đến **nhận xét có điều kiện**:

| Tầng                        | Hoạt động                                                                                                      | Nguồn dữ liệu                             | Nhãn hiển thị                                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **T1 Nghe–nhại**            | Nghe mẫu, ghi âm, **so đường cao độ (pitch)** và độ dài giữa bản mẫu và bản ghi, hiển thị hai đường chồng nhau | Web Audio, tính ở client, xác định        | **Đo được** (chỉ "đường cao độ gần/xa mẫu", không gọi là "điểm phát âm")                                                  |
| **T2 Đọc theo kịch bản**    | Đọc câu, nhận dạng giọng nói trình duyệt/dịch vụ miễn phí, so khớp văn bản                                     | Web Speech API hoặc nhà cung cấp miễn phí | **Đo được một phần** ("Nghe ra: …" để người học tự đối chiếu); không kết luận đúng/sai thanh nếu nhận dạng không đáng tin |
| **T3 Hội thoại tình huống** | Đối thoại với nhân vật AI (quán cà phê, phỏng vấn, hỏi đường)                                                  | LLM miễn phí qua router (mục 8)           | **AI nhận xét**, kèm dòng "Đây là nhận xét của AI, có thể sai."                                                           |

**Khi AI hỏng:** T3 chuyển sang **kịch bản có sẵn** (người học chọn câu trả lời/đọc câu mẫu), T1 và T2 vẫn chạy. Có kiểm thử cho trường hợp này (mục 12.6).

### 6.7 Đọc, nghe, video, podcast

Xem chi tiết nguồn và giấy phép ở mục 7.4. Chức năng chung: **chạm chữ để tra**, nghe từng câu lặp lại, hiển thị/ẩn pinyin, chậm/nhanh, đánh dấu từ để ôn.

### 6.8 Trung tâm thi

- Mô phỏng **cấu trúc** đề HSK (nghe, đọc, viết) theo chuẩn hiện hành đã xác minh (mục 7.2). Nhãn rõ ràng: **"Luyện tập mô phỏng, không phải đề thi chính thức."**
- Chấm tự động các phần đáp án cố định; phần viết/nói: chỉ có **tự đánh giá theo thang** và (nếu có) AI nhận xét có nhãn.
- **Không** hiển thị "điểm dự đoán HSK" cho đến khi có dữ liệu hiệu chuẩn thật (mục 1.3).

---

## 7. NỘI DUNG & HỌC LIỆU

### 7.1 Nguyên tắc nội dung

1. **Giấy phép trước, nội dung sau.** Không đưa vào repo thứ gì chưa rõ giấy phép. Mỗi tệp nội dung có trường `source` và `license`.
2. **Chất lượng hơn số lượng.** Một chặng HSK 1 hoàn chỉnh, đúng, có âm thanh tốt hơn 10 cấp dở dang.
3. **Đa dạng loại:** từ vựng, chữ, ngữ pháp, hội thoại, bài đọc, nghe, video, podcast, văn hóa. Nhưng mỗi loại vào theo phase (mục 6.2), không đẩy tất cả cùng lúc.
4. **Gắn nhãn trạng thái** (7.5) và hiển thị cho người học ở dạng nhẹ nhàng.
5. **Tách nội dung khỏi code:** nội dung là gói JSON có schema, kiểm tra tự động, phiên bản hóa (mục 9.3).
6. **Không phụ thuộc nội dung cũ.** Cái gì trong dự án cũ không qua audit (7.7) thì bỏ, kể cả bỏ cả lộ trình cũ nếu làm lại tốt hơn.

### 7.2 Sổ dữ kiện (Fact Registry) — HSK

Tệp `docs/facts/hsk-facts.yml`, mỗi dữ kiện có: `id`, `claim`, `source_url`, `source_page`, `retrieved_at`, `status` (`verified` | `needs_verification`), `verified_by`.

Chỉ chuyển sang `verified` khi **trích trực tiếp từ tài liệu gốc** do cơ quan có thẩm quyền công bố (Trung tâm CTI/Hanban; chuẩn quốc gia GF0025-2021 và tài liệu đi kèm). Các dữ kiện dưới đây là **trí nhớ của người soạn, tất cả `needs_verification`**:

| Dữ kiện                                          | Giá trị ghi nhớ                                                             | Trạng thái                                                  |
| ------------------------------------------------ | --------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Chuẩn trình độ HSK mới                           | 3 giai đoạn, 9 cấp (1–3 sơ cấp, 4–6 trung cấp, 7–9 cao cấp)                 | needs_verification                                          |
| Từ vựng tích lũy theo cấp                        | 1: 500 · 2: 1.272 · 3: 2.245 · 4: 3.245 · 5: 4.316 · 6: 5.456 · 7–9: 11.092 | needs_verification                                          |
| Chữ Hán tích lũy                                 | 1: 300 · 2: 600 · 3: 900 · 4: 1.200 · 5: 1.500 · 6: 1.800 · 7–9: 3.000      | needs_verification                                          |
| Kỳ thi chính thức theo chuẩn mới                 | Dự kiến kỳ thi đầu tiên vào **tháng 12/2026** (ghi nhận 13/12/2026)         | needs_verification, **xác minh trước khi nêu ra giao diện** |
| HSK 2.0 (6 cấp, 5.000 từ) vẫn còn dùng song song | —                                                                           | needs_verification                                          |

**Quy tắc hiển thị:** giao diện chỉ nêu con số/ngày tháng đã `verified`; chưa verified thì dùng cách nói không số ("theo chuẩn HSK mới") hoặc ẩn. Task **R-02** (Phase 0): lấy PDF chuẩn từ nguồn chính thức, trích số liệu, chuyển trạng thái.

### 7.3 Nguồn dữ liệu miễn phí có thể dùng (cần xác minh giấy phép từng nguồn trước khi đưa vào)

| Nguồn                                                  | Dùng cho                                               | Giấy phép (ghi nhớ)                              | Việc phải làm                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| CC-CEDICT                                              | Từ điển Hán–Anh                                        | CC BY-SA                                         | Ghi công, share-alike với dữ liệu phái sinh; xác minh                               |
| Unihan (Unicode)                                       | Thuộc tính chữ Hán, âm Hán–Việt (trường `kVietnamese`) | Điều khoản Unicode                               | Xác minh phạm vi và chất lượng, đối chiếu thủ công cho chữ dùng trong lộ trình      |
| Make Me a Hanzi (dữ liệu nét/phân rã)                  | Thứ tự nét, hoạt ảnh                                   | Dựa trên font mở (Arphic/…)                      | Xác minh giấy phép **trước** khi dùng thương mại hay phân phối                      |
| Tatoeba                                                | Câu ví dụ                                              | CC BY 2.0 FR (phần lớn)                          | Ghi công người đóng góp; lọc chất lượng, không tin hoàn toàn                        |
| Wiktionary/Wikisource                                  | Chuyện chữ, văn bản miền công cộng                     | CC BY-SA                                         | Ghi công                                                                            |
| Văn bản miền công cộng (cổ văn, truyện ngụ ngôn)       | Đọc nâng cao                                           | Miền công cộng                                   | Kiểm bản dịch/bản chú giải có bản quyền riêng không                                 |
| Nội dung **tự viết** (hội thoại, bài đọc, bài văn hóa) | Lõi lộ trình                                           | Của dự án (đặt giấy phép rõ)                     | Quy trình ở 7.6                                                                     |
| Chuẩn HSK (danh sách từ)                               | Căn cứ lộ trình                                        | Tài liệu chính thức; điều khoản sao chép chưa rõ | Dùng như **tham chiếu** (id, cấp); không đăng lại nguyên bảng khi chưa rõ giấy phép |

**Không dùng:** giáo trình in (HSK Standard Course, Hán ngữ…), đề thi, ảnh/âm thanh từ app đối thủ, lời bài hát, phụ đề tải từ web không rõ nguồn.

### 7.4 Video, podcast, bài đọc — đa dạng nhưng hợp pháp

| Loại                 | Cách làm                                                                                                                                                                             | Ranh giới pháp lý                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Video**            | **Nhúng** trình phát chính thức (YouTube iframe) từ kênh có cho phép nhúng; Jiayou thêm lớp **câu hỏi + từ khóa + ghi chú tự soạn** quanh video (không sao chép video, không tải về) | Không tải/lưu lại nội dung của người khác; không cắt phụ đề từ video rồi đăng lại; kiểm điều khoản nhúng; ưu tiên nội dung CC hoặc video do dự án tự làm |
| **Podcast**          | Liên kết ra/nhúng trình phát nguồn; ghi chú nghe + từ khóa tự soạn; **ưu tiên podcast tự thu** bằng giọng người thật (bạn bè, người tình nguyện, có đồng ý bằng văn bản)             | Không rehost âm thanh; tự thu thì lưu bản đồng ý                                                                                                         |
| **Bài đọc phân cấp** | Tự soạn hoặc AI nháp → kiểm tra → chủ dự án duyệt → ghi trạng thái                                                                                                                   | Nhãn rõ "chưa có người bản xứ duyệt" nếu chưa có                                                                                                         |
| **Âm thanh mẫu**     | Thu âm giọng người thật cho các bài lõi (HSK 1–2) khi có thể; trong lúc chưa có, dùng TTS miễn phí nhưng **kiểm điều khoản sử dụng** và gắn nhãn "Giọng máy"                         | Đừng nói "giọng bản xứ" nếu là TTS                                                                                                                       |
| **Hình ảnh**         | Tự vẽ/AI tạo có giấy phép rõ/ảnh CC0                                                                                                                                                 | Ghi nguồn                                                                                                                                                |

**Cách dùng:** nội dung bên thứ ba là **"lớp bọc" (wrapper)**: Jiayou tạo giá trị bằng cách chọn lọc, gắn mức độ (HSK/CEFR), tạo câu hỏi, giải thích Hán–Việt; không cạnh tranh với chính nội dung.

### 7.5 Nhãn trạng thái nội dung

| Nhãn              | Nghĩa                                                                     | Hiển thị                                        |
| ----------------- | ------------------------------------------------------------------------- | ----------------------------------------------- |
| `draft`           | AI/người nháp, chưa kiểm                                                  | Chỉ dùng trong dev; không phát hành             |
| `auto-checked`    | Qua bộ kiểm tra tự động (7.6)                                             | Có thể phát hành ở chế độ "Thử nghiệm", có nhãn |
| `owner-reviewed`  | Chủ dự án đã đọc                                                          | Phát hành; không ghi là "chuyên gia duyệt"      |
| `expert-reviewed` | Có người thật (giáo viên/người bản xứ) duyệt, kèm tên/ngày trong sổ duyệt | Chỉ khi có thật                                 |

Giao diện chỉ được nói "đã duyệt bởi chuyên gia" khi `expert-reviewed` và có bản ghi trong `docs/review-log.md`.

### 7.6 Quy trình sản xuất & kiểm tra nội dung (không có giáo viên thật)

1. **Nháp** (AI hoặc tự soạn) theo schema `content-schema`.
2. **Kiểm tra tự động** (chạy trong CI, thất bại = chặn merge):
   - Schema hợp lệ; id duy nhất; liên kết giữa thẻ/bài đúng.
   - **Pinyin khớp chữ Hán** (dùng thư viện pinyin + từ điển, so sánh, đánh dấu khác biệt để người xem).
   - Chữ trong bài **nằm trong phạm vi đã học + danh sách từ cho phép của cấp** (không "nhồi" chữ lạ không giải thích).
   - Câu hỏi có **đúng một** đáp án; phương án nhiễu không trùng nghĩa; độ dài phương án cân bằng.
   - Âm thanh có tồn tại, đúng thời lượng, đúng id.
   - Giấy phép/nguồn có đủ trường.
3. **Chủ dự án duyệt** theo danh sách rút gọn (Phụ lục B.3): đọc to thử, kiểm tra Hán–Việt, kiểm tra tự nhiên của câu.
4. **Đối chiếu chéo bằng AI thứ hai** (mô hình khác hãng) để _tìm lỗi nghi ngờ_, **không** dùng để chứng nhận đúng.
5. **Báo lỗi từ người dùng** → hàng đợi lỗi nội dung → sửa → đánh dấu `owner-reviewed`.
6. Khi có điều kiện: tìm tình nguyện viên người bản xứ/giáo viên duyệt mẫu (5–10% nội dung mỗi đợt) và ghi vào `review-log`.

### 7.7 Audit nội dung & mã cũ (Task R-03, Phase 0)

AI đọc **báo cáo kiểm kê repo** (nếu có) và quét repo, lập bảng `docs/legacy-audit.md` với cột: _mục – giữ / sửa / bỏ – lý do – rủi ro pháp lý_. Bắt buộc xử lý:

- **Các tệp nội dung thương mại/nguồn chưa rõ bản quyền** trong repo (báo cáo kiểm kê nhắc tới nhóm ~50 tệp "CTI"): coi là **không được xuất bản** cho tới khi xác minh nguồn; chuyển ra khỏi nhánh phát hành.
- **Các tuyên bố không có căn cứ** trong "hành trình HSK 1" hiện có (số ngày, kết quả, độ phủ, "đã duyệt"): gỡ hoặc đổi thành cách nói đã xác minh.
- Mọi chỗ "điểm số", "AI chấm" hay "đã kiểm tra bởi giáo viên" không có hệ thống thật đứng sau: gỡ.

---

## 8. HỆ THỐNG AI — MIỄN PHÍ, NHIỀU TẦNG, KHÔNG ĐIỂM CHẾT ĐƠN

### 8.1 Nguyên tắc

1. **AI là gia vị, không là món chính.** Mọi luồng cốt lõi (học, ôn, tra, luyện viết, nghe–nhại) **không gọi AI**.
2. **Mỗi chỗ dùng AI có phương án hạ cấp xác định** (8.4) và test chứng minh điều đó.
3. **Không gửi dữ liệu cá nhân** (tên thật, email, ghi âm gắn danh tính) cho nhà cung cấp AI. Gửi nội dung đã ẩn danh, ngắn nhất có thể.
4. **Mọi đầu ra AI** đều: qua schema JSON, qua bộ lọc an toàn, gắn nhãn "AI nhận xét", có nút "Báo cáo".
5. Hạn mức/điều khoản của gói miễn phí **thay đổi**; mọi con số ở đây là `needs_verification`, router phải sống được khi bất kỳ nhà cung cấp nào biến mất.

### 8.2 Năm tầng (từ chắc chắn đến linh hoạt)

| Tầng   | Tên                                    | Cách hoạt động                                                                                | Sập thì sao                        |
| ------ | -------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------- |
| **L0** | **Xác định (deterministic)**           | Quy tắc, so khớp, thuật toán (SRS, so pinyin, so nét, so pitch)                               | Không sập vì không phụ thuộc ngoài |
| **L1** | **Nội dung dựng sẵn**                  | Giải thích, ví dụ, hội thoại, câu hỏi đã tạo và **đã kiểm** từ trước (lưu trong gói nội dung) | Không phụ thuộc runtime            |
| **L2** | **Bộ nhớ đệm phản hồi**                | Phản hồi AI đã dùng trước đó cho cùng đầu vào chuẩn hóa (lưu ở server, thời hạn rõ ràng)      | Có sẵn khi AI sập                  |
| **L3** | **Router nhiều nhà cung cấp miễn phí** | Gọi lần lượt/nhanh nhất theo thứ tự ưu tiên                                                   | Mạch ngắt chuyển nhà cung cấp      |
| **L4** | **Chế độ "AI tắt"**                    | Giao diện ẩn/đổi các tính năng AI; hiện thông báo nhẹ; mọi thứ còn lại vẫn chạy               | Bản thân là phương án cuối         |

### 8.3 Thiết kế router (`packages/ai-router`)

- **Giao diện thống nhất** `generate({task, input, schema, timeoutMs})` trả về `{ok, data, provider, latencyMs, fromCache}` hoặc `{ok:false, reason}`. Code ứng dụng **không biết** nhà cung cấp nào.
- **Danh sách nhà cung cấp cấu hình được** bằng tệp (không hard-code): mỗi mục có `id`, `endpoint`, `models`, `rateLimit`, `priority`, `enabled`. Ví dụ ứng viên (cần xác minh khả dụng/điều khoản trước khi bật): Google Gemini (gói miễn phí), Groq, OpenRouter (mô hình miễn phí), Cloudflare Workers AI, Mistral, các endpoint tương thích OpenAI khác. **Cần ít nhất 3 nhà cung cấp độc lập đã cấu hình trước khi tính năng AI nào được phát hành.**
- **Mạch ngắt (circuit breaker)** cho mỗi nhà cung cấp: sau N lỗi liên tiếp → tạm ngưng X phút → thử lại từng ít.
- **Thời gian chờ ngắn** (ví dụ 6–8 giây cho tương tác; 20 giây cho nội dung nền), **thử lại có giới hạn**, **jitter**.
- **Tải chia đều & hạn mức:** đếm lượt theo nhà cung cấp; vượt ngân sách ngày → bỏ qua nhà cung cấp đó.
- **Xác thực đầu ra:** schema (Zod), độ dài, ngôn ngữ, từ cấm; trả về lỗi `invalid_output` rồi thử nhà cung cấp kế.
- **Bảo mật:** khóa API chỉ ở server (route/edge function), không bao giờ ở client; giới hạn tốc độ theo người dùng/IP; chặn lạm dụng.
- **Prompt có phiên bản** (`prompts/<task>/vN.md`), mỗi prompt có bộ **ví dụ kiểm thử vàng** (golden set) chạy trong CI bằng mô hình giả (mock) và định kỳ bằng mô hình thật.
- **Quan sát:** log ẩn danh `{task, provider, ok, latency}`; trang nội bộ `/admin/ai-health` (chỉ chủ dự án).

### 8.4 Bảng hạ cấp theo tính năng

| Tính năng dùng AI           | Khi AI không có sẵn                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| Giải thích "Vì sao sai?"    | Dùng giải thích dựng sẵn (L1) gắn với loại lỗi; nếu không có, hiện đáp án + quy tắc ngắn |
| Hội thoại tình huống (T3)   | Chuyển sang kịch bản có sẵn, người học chọn câu                                          |
| Nhận xét bài viết           | Đưa tiêu chí tự đánh giá (checklist) và ví dụ mẫu                                        |
| Tạo bài đọc mới cá nhân hóa | Dùng bài đọc có sẵn theo cấp                                                             |
| Gợi ý nội dung              | Gợi ý theo quy tắc (thẻ đến hạn → điểm yếu → bài tiếp theo)                              |
| Nhận dạng giọng nói         | Nghe–nhại + so đường cao độ (T1)                                                         |

**Quy tắc test:** bộ kiểm thử E2E "Mọi AI tắt" (mục 12.6) phải chạy xanh ở mỗi phase.

### 8.5 An toàn & riêng tư với AI

- Bộ lọc nội dung cho đầu vào/đầu ra, đặc biệt **chế độ Nhí** (chỉ dùng L0–L2, **không** hội thoại tự do với AI).
- Chống prompt injection: nội dung người dùng đặt trong khối dữ liệu, không bao giờ ghép làm chỉ thị; đầu ra qua schema.
- Không dùng nội dung người học để huấn luyện bất cứ gì; kiểm điều khoản của từng nhà cung cấp về việc lưu trữ/huấn luyện và **chỉ bật nhà cung cấp cho phép tắt việc này hoặc không dùng dữ liệu để huấn luyện** nếu có lựa chọn.

### 8.6 Ngân sách 0đ & minh bạch chi phí

- Mục tiêu: chi phí hạ tầng cố định = **0đ** ở giai đoạn đầu (gói miễn phí của hosting/DB/AI), có **trang công khai** "Jiayou vận hành thế nào": dùng dịch vụ nào, giới hạn gì, nếu hết hạn mức thì tính năng nào tạm dừng.
- **Rủi ro cần quyết định sớm (đưa vào bảng quyết định 14.1):** các gói miễn phí có hạn mức và điều khoản có thể thay đổi; có thể một số tài nguyên không cho phép dùng thương mại. Khi vượt ngưỡng, ưu tiên: (1) bật bộ nhớ đệm; (2) tắt tính năng AI không lõi; (3) tối ưu thời gian cache; (4) mới tính đến khoản chi nhỏ/ủng hộ tự nguyện (không paywall).
- **Cảnh báo ngưỡng:** khi sử dụng đạt 70% hạn mức bất kỳ dịch vụ nào, ghi cảnh báo trong `/admin`.

---

## 9. KIẾN TRÚC & HỆ SINH THÁI

### 9.1 Nguyên tắc

- **Đơn giản trước, mở rộng khi có lý do (YAGNI).** Chỉ tách thành gói/nền tảng khi có ít nhất hai nơi dùng hoặc khi nó giúp kiểm thử.
- **Tách "ngôn ngữ" ra khỏi "nền tảng".** Lõi không được hard-code tiếng Trung; mọi thứ riêng của tiếng Trung nằm ở `lang-zh`. Khi làm ngôn ngữ thứ hai (Nhật, Anh, Hàn…) chỉ phải viết gói ngôn ngữ mới. **Không** xây gói `lang-ja` trước khi có người học thật của tiếng Trung.
- **Học tại server là sự thật; trình duyệt chỉ giữ phiên làm việc tạm** (phù hợp "chỉ học online").

### 9.2 Cấu trúc kho mã (monorepo, pnpm workspace)

```
apps/
  web/                 # Next.js (App Router), giao diện
packages/
  core/                # SRS, tiến độ, lộ trình, kiểu dữ liệu chung (không biết ngôn ngữ nào)
  lang-zh/             # Pinyin, chữ Hán, thanh điệu, tách từ, Hán–Việt, luật HSK
  content-schema/      # Zod schema + công cụ kiểm tra nội dung
  ui/                  # Thiết kế token + component dùng lại
  ai-router/           # Router nhiều tầng (mục 8)
content/
  zh/
    packs/             # Gói nội dung JSON theo cấp/chặng
    copy/              # Lời chào, microcopy (i18n)
docs/
  adr/  facts/  decision-log.md  friction-log.md  legacy-audit.md  review-log.md  _archive/
tools/                 # Script kiểm tra, sinh dữ liệu, kiểm tra giấy phép
```

### 9.3 Giao diện gói ngôn ngữ (chỉ khai báo trước, hiện thực khi cần)

```ts
interface LanguagePack {
  id: string; // 'zh'
  script: "hanzi" | "kana" | "latin";
  phonetics: PhoneticSystem; // pinyin / romaji / IPA
  segment(text: string): Token[]; // tách từ
  validateItem(item: ContentItem): Issue[];
  levels: LevelFramework; // HSK / JLPT / CEFR
}
```

### 9.4 Dữ liệu chính (Supabase/Postgres, RLS bật cho **mọi** bảng)

`profiles` (tên gọi, `address_style`, mục tiêu, múi giờ, `is_child`, `guardian_consent`) · `content_packs` · `items` · `lessons` · `progress` · `review_cards` (trạng thái FSRS) · `review_logs` · `reports` (báo lỗi) · `ai_cache` · `feature_flags` · `consents`.

**Quy tắc RLS:** người dùng chỉ đọc/ghi dòng của mình; nội dung công khai chỉ đọc; thao tác quản trị đi qua server với vai trò riêng. Mỗi migration kèm **test RLS** (thử truy cập chéo người dùng phải thất bại).

### 9.5 Đồng bộ tiến độ (online-only)

Máy chủ là nơi lưu chính. Client gửi sự kiện học theo lô nhỏ, **idempotent** (có `event_id` duy nhất), có hàng đợi ngắn trong phiên để chịu được gián đoạn vài giây–phút (mục 6.1). Xung đột: **máy chủ thắng**, trừ trường hợp cùng tài khoản học trên hai thiết bị — hợp nhất theo thời điểm sự kiện.

### 9.6 Tầm nhìn hệ sinh thái (không làm sớm, chỉ chừa đường)

Giai đoạn dài: một "nền tảng học ngôn ngữ" với (1) tài khoản và hồ sơ học chung; (2) gói nội dung/ngôn ngữ cắm thêm; (3) công cụ cho người soạn bài (editor nội dung có kiểm tra tự động, dùng lại bộ kiểm tra ở 7.6); (4) API công khai cho tra từ Hán–Việt (nếu giấy phép cho phép). Điều kiện để mở rộng: tiếng Trung đạt cổng G5 (mục 14.4) và có người học thật.

---

## 10. LUẬT KỸ THUẬT (ENGINEERING CONSTITUTION)

### 10.1 Công nghệ cố định (không đổi nếu chưa có ADR)

Next.js (App Router) · TypeScript **strict** · pnpm workspace · Supabase (Auth, Postgres, RLS) · ts-fsrs · Zod · Vitest · Playwright · axe-core · Tailwind CSS (đọc token từ `packages/ui`) hoặc CSS variables thuần — **chọn một ở ADR-001, không trộn**. Mọi thư viện mới cần: lý do, giấy phép, kích thước, có người bảo trì (ghi vào ADR nhỏ).

### 10.2 Quy tắc viết code

1. `strict: true`, **cấm `any`** (dùng `unknown` + thu hẹp kiểu), cấm `@ts-ignore` (dùng `@ts-expect-error` kèm lý do và issue).
2. **Hàm thuần cho logic học** (SRS, chấm, chọn câu): không chạm DOM/mạng; có test.
3. Mọi dữ liệu vào (form, API, JSON nội dung) **qua Zod** trước khi dùng.
4. Lỗi: dùng kết quả có kiểu (`Result<T,E>`) cho logic; không `catch` rồi nuốt. Mọi lỗi người dùng nhìn thấy có chuỗi i18n thân thiện + hành động tiếp.
5. **Không có chuỗi hiển thị hard-code** trong component; dùng i18n. **Không hard-code số/ngày HSK**; đọc từ sổ dữ kiện đã `verified`.
6. Component: một trách nhiệm, props rõ kiểu, không phụ thuộc vào vị trí trang. Tối đa ~200 dòng/tệp; vượt thì tách.
7. Không logic nghiệp vụ trong component hiển thị; đặt ở `packages/core` hoặc `lang-zh`.
8. Không đọc `Math.random()` ở nơi cần tái lập (chọn lời chào, sắp xếp câu hỏi): dùng **hàm ngẫu nhiên có hạt giống (seeded)** để test được.
9. Không `console.log` thừa trong bản phát hành; dùng logger có cấp độ.
10. Đặt tên: tiếng Anh cho code, tiếng Việt cho nội dung/UI. `camelCase` biến/hàm, `PascalCase` component/kiểu, `kebab-case` tệp, `SCREAMING_SNAKE` hằng. Boolean bắt đầu bằng `is/has/can/should`.
11. Chú thích nói **vì sao**, không nhắc lại **cái gì**. Chỗ phức tạp (SRS, đồng bộ, RLS) có tài liệu ngắn trong `docs/`.

### 10.3 Cấu trúc trang & route

- Mỗi route trong `apps/web/app/...` chỉ gồm: `page.tsx` (ghép), `loading.tsx`, `error.tsx`, `not-found.tsx` khi cần. Logic ở gói; UI dùng component từ `packages/ui`.
- Cách "xây một trang" xem công thức ở mục 11.10.
- Dữ liệu học lấy trên server (Server Components/route handlers); client chỉ giữ trạng thái tương tác.

### 10.4 Git, ADR, nhật ký quyết định

- Nhánh: `main` (luôn xanh, luôn phát hành được) ← `feat/<phase>-<tên>` ← commit nhỏ. Commit theo kiểu _Conventional Commits_ (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Mỗi PR/phiên làm việc: **một task**, kèm bằng chứng (kết quả test, ảnh chụp) và cập nhật `docs/decision-log.md` nếu có quyết định.
- **ADR** (`docs/adr/NNN-tên.md`, mẫu ở Phụ lục C) cho quyết định kiến trúc khó đảo ngược: thư viện lớn, mô hình dữ liệu, nhà cung cấp, ranh giới gói.
- Không đẩy trực tiếp lên `main` bằng việc chưa qua cổng kiểm tra (typecheck, lint, test, kiểm nội dung).

### 10.5 Bảo mật

- RLS bật cho mọi bảng; **test RLS** bắt buộc cho mỗi bảng mới.
- Khóa/bí mật chỉ ở biến môi trường server; có `.env.example`, **không commit** bí mật; quét bí mật trong CI.
- Header bảo mật: CSP chặt (liệt kê rõ nguồn nhúng video/podcast), `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`.
- Giới hạn tốc độ cho API đăng nhập, báo lỗi, AI. Kiểm tra đầu vào, escape đầu ra (tên gọi, nhận xét, bình luận).
- Phụ thuộc: bật cảnh báo lỗ hổng; cập nhật theo lịch hàng tháng.

### 10.6 Riêng tư & trẻ em

- **Thu thập tối thiểu:** email (hoặc đăng nhập Google), tên gọi, mục tiêu, tiến độ. Không thu thập thứ không cần.
- Có **chính sách quyền riêng tư** bằng tiếng Việt dễ hiểu, trang **xuất dữ liệu** và **xóa tài khoản** (1 nơi, ≤ 3 chạm) trước khi mở cho người dùng ngoài.
- **Trẻ em:** luật Việt Nam về bảo vệ dữ liệu cá nhân có quy định riêng về trẻ em và sự đồng ý của cha mẹ/người giám hộ (ghi nhớ: Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân mới ban hành; **cần xác minh nội dung và hiệu lực hiện hành**, đây không phải tư vấn pháp lý). Chế độ Nhí chỉ bật ở Phase 5 **sau khi** task **R-04** (rà soát pháp lý, tìm tư vấn có chuyên môn nếu có thể) hoàn tất. Cho đến lúc đó: không dành riêng cho trẻ dưới độ tuổi quy định, có điều khoản độ tuổi và cơ chế xác nhận phụ huynh tối thiểu.
- Không quảng cáo, không theo dõi bên thứ ba, không liên kết ra ngoài trong chế độ Nhí.

### 10.7 Phân tích (analytics) ẩn danh

Chỉ dùng công cụ **tôn trọng riêng tư**, tự lưu hoặc không cookie; không bán dữ liệu. Chỉ đo các sự kiện ở mục 1.3 (hoàn thành bài, phiên ôn, quay lại D7/D30, lỗi nội dung báo cáo, thời gian tới khoảnh khắc đầu). Người dùng tắt được ở Cài đặt, không đánh đổi chức năng.

### 10.8 Hiệu năng (ngân sách)

Mục tiêu trên điện thoại tầm trung + mạng 4G: **LCP ≤ 2,5 s**, **INP ≤ 200 ms**, **CLS ≤ 0,1**; JS ban đầu của trang chính **≤ 170 KB gzip** (con số này đặt để đo, điều chỉnh bằng ADR có số liệu). Phông chữ: nạp tập con chữ cần dùng, `font-display: swap`; âm thanh nạp khi cần, không nạp trước toàn bộ. Kiểm bằng Lighthouse CI/Playwright trên các trang chính.

### 10.9 Truy cập (accessibility) — tiêu chuẩn WCAG 2.2 AA

Tương phản tối thiểu 4,5:1 (chữ thường), 3:1 (chữ lớn, biểu tượng, viền ô nhập); điều hướng bàn phím đầy đủ, `focus` rõ; nhãn cho mọi điều khiển; không truyền đạt thông tin **chỉ bằng màu** (thanh điệu có cả hình dạng/ký hiệu); `prefers-reduced-motion` được tôn trọng; mục chạm ≥ **44×44 px**; thông báo lỗi liên kết với ô nhập; đọc được bằng trình đọc màn hình với chữ Hán có `lang="zh-Hans"`.

### 10.10 Cờ tính năng & phụ thuộc ngoài

- Mọi tính năng chưa hoàn tất nằm sau `feature_flags` (mặc định **tắt** ở môi trường phát hành). Cờ có chủ sở hữu, ngày xóa dự kiến.
- Mọi dịch vụ ngoài (AI, TTS, nhúng video) bọc qua một lớp trung gian có thể thay thế; hỏng thì có phương án (mục 8.4).

---

## 11. LUẬT THIẾT KẾ & GIAO DIỆN

### 11.1 Nguyên tắc

1. **Đẹp, hiện đại, dễ dùng:** ít thứ trên một màn hình; một việc chính một lần; phản hồi tức thì.
2. **Bản sắc:** Đèn lồng, nền mận tối, vàng ấm và chữ Hán nổi bật. Giữ nét ngọc bích cho phản hồi đúng.
3. **Mobile-first** (360–430 px), nhưng desktop không phải bản phóng to của điện thoại.
4. **Chữ Hán là nhân vật chính:** to, rõ, có không gian xung quanh.
5. **Mọi thứ đi qua token.** Không giá trị màu/cỡ/khoảng cách viết tay trong component.

### 11.2 Màu sắc · Đèn lồng

**Chế độ sáng**

| Token | Hex | Tương phản |
|---|---|---|
| `--bg` | `#FFF9F2` | — |
| `--surface` | `#FFFFFF` | — |
| `--surface-2` | `#F7E8EE` | — |
| `--ink` | `#29182E` | Trên bề mặt thẻ 16.61:1 |
| `--muted` | `#65485F` | Trên bề mặt thẻ 7.94:1 |
| `--primary` | `#A1332B` | Trên bề mặt thẻ 6.94:1 |
| `--on-primary` | `#FFFFFF` | Trên nút chính 6.94:1 |
| `--brand-violet` | `#623392` | Trên bề mặt thẻ 8.72:1 |
| `--gold` | `#FFE1A0` | — |
| `--success` | `#08654E` | Trên bề mặt thẻ 7.04:1 |
| `--info` | `#1A5988` | Trên bề mặt thẻ 7.42:1 |
| `--danger` | `#9D2A48` | Trên bề mặt thẻ 7.35:1 |
| `--border-strong` | `#82627C` | Trên bề mặt thẻ 5.27:1 |
| `--border` | `#E6D2DE` | — |
| `--focus` | `#6636A0` | Trên bề mặt thẻ 8.08:1 |
| `--tone-1` | `#1D5FB8` | Trên bề mặt thẻ 6.21:1 |
| `--tone-2` | `#0B6B53` | Trên bề mặt thẻ 6.48:1 |
| `--tone-3` | `#6D3A9C` | Trên bề mặt thẻ 7.68:1 |
| `--tone-4` | `#B42318` | Trên bề mặt thẻ 6.57:1 |
| `--tone-neutral` | `#5B6B65` | Trên bề mặt thẻ 5.62:1 |

**Chế độ tối**

| Token | Hex | Tương phản |
|---|---|---|
| `--bg` | `#28162D` | — |
| `--surface` | `#352039` | — |
| `--surface-2` | `#472743` | — |
| `--ink` | `#FFF2EC` | Trên bề mặt thẻ 13.52:1 |
| `--muted` | `#DEC5D6` | Trên bề mặt thẻ 9.22:1 |
| `--primary` | `#FFCC74` | Trên bề mặt thẻ 9.98:1 |
| `--on-primary` | `#28162D` | Trên nút chính 11.38:1 |
| `--brand-violet` | `#CEAAFF` | Trên bề mặt thẻ 7.63:1 |
| `--gold` | `#FFCC74` | — |
| `--success` | `#62E0B4` | Trên bề mặt thẻ 9.06:1 |
| `--info` | `#91DEFF` | Trên bề mặt thẻ 9.95:1 |
| `--danger` | `#FFA5B2` | Trên bề mặt thẻ 7.96:1 |
| `--border-strong` | `#AA82A1` | Trên bề mặt thẻ 4.53:1 |
| `--border` | `#694660` | — |
| `--focus` | `#FFD99B` | Trên bề mặt thẻ 11.04:1 |
| `--tone-1` | `#87C3FF` | Trên bề mặt thẻ 7.96:1 |
| `--tone-2` | `#74E2BD` | Trên bề mặt thẻ 9.43:1 |
| `--tone-3` | `#D9ACFF` | Trên bề mặt thẻ 7.97:1 |
| `--tone-4` | `#FFAAA2` | Trên bề mặt thẻ 8.13:1 |
| `--tone-neutral` | `#DEC5D6` | Trên bề mặt thẻ 9.22:1 |

Màu thanh điệu luôn có nhãn hoặc đường cong đi kèm. Script kiểm tra WCAG tái tạo các tỉ lệ, kiểm tra thêm chữ trên nền trang, thẻ nổi và viền điều khiển.

### 11.3 Chữ

- **Be Vietnam Pro** (giao diện, tiếng Việt), **Noto Sans SC** (chữ Hán). Tùy chọn kiểu chữ Khải (thư pháp) cho chữ lớn ở màn chữ tượng hình — kiểm tra giấy phép phông.
- Thang cỡ (px, cơ sở 16): `12 / 14 / 16 / 18 / 20 / 24 / 32 / 40`; chữ Hán hiển thị học: `48 / 72 / 96 / 128`.
- `line-height`: văn bản 1,5; tiêu đề 1,25; **dòng có dấu tiếng Việt chồng không dưới 1,3**; dòng có pinyin trên chữ Hán không dưới 1,8.
- Độ rộng dòng đọc ≤ 70 ký tự. Người dùng chỉnh được cỡ chữ 100/125/150%, mọi bố cục không vỡ.

### 11.4 Khoảng cách, bo góc, đổ bóng

- Lưới **4px**; token `space-1…space-12` = 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 px.
- Bo góc: `radius-sm 8`, `radius-md 12`, `radius-lg 20`, `radius-full`. Đổ bóng: 3 mức (`shadow-1/2/3`), mềm, một nguồn sáng.
- Lề ngang trang: **16 px** (điện thoại), 24 px (máy tính bảng), khung nội dung tối đa 1120 px.

### 11.5 Chuyển động

- Thời lượng: `fast 120ms`, `base 200ms`, `slow 320ms`; hàm `ease-out` cho vào, `ease-in` cho ra. Không hoạt ảnh vô hạn trừ chỉ báo tải.
- **Giảm chuyển động:** khi `prefers-reduced-motion`, thay bằng chuyển mờ; hoạt ảnh chữ tượng hình hiển thị khung cuối.
- Phản hồi đúng/sai: ≤ 200 ms; âm thanh nhỏ, **tắt được**, không tự phát khi vào trang.

### 11.6 Bố cục & điều hướng

- **Điện thoại:** thanh dưới 5 mục — _Trang chủ · Học · Ôn · Khám phá · Tôi_. Nút hành động chính ở vùng ngón cái. Tra nhanh là nút nổi/thanh tìm kiếm đầu trang.
- **Máy tính:** thanh bên trái thu gọn; nội dung bài học ở giữa, khung tra từ bên phải.
- Trong bài học: ẩn thanh điều hướng, chỉ còn **thoát (X)**, thanh tiến độ, và nút kiểm tra; thoát luôn hỏi lại nhẹ nhàng và **giữ tiến độ**.

### 11.7 Giải phẫu một trang & các trạng thái bắt buộc

Mỗi trang gồm: **tiêu đề rõ + việc chính + nội dung**. Và **bắt buộc có** 5 trạng thái:

| Trạng thái  | Yêu cầu                                                               |
| ----------- | --------------------------------------------------------------------- |
| Đang tải    | Khung xương (skeleton) cùng kích thước nội dung, không nhảy bố cục    |
| Rỗng        | Giải thích + một hành động ("Chưa có thẻ nào. Bắt đầu bài đầu tiên?") |
| Lỗi         | Câu xin lỗi + **Thử lại** + đường thoát (về trang chủ/ôn bài)         |
| Thành công  | Phản hồi cụ thể, hướng tới bước kế tiếp                               |
| Ngoại tuyến | Giữ phiên tạm, trang "Đang ngoại tuyến" (mục 6.1)                     |

### 11.8 Bộ component lõi (`packages/ui`)

`Button` (primary/secondary/ghost, 3 cỡ) · `IconButton` · `Card` · `ProgressBar` · `Chip` · `Input` · `Toast` · `Dialog/Sheet` · `Tabs` · `Tooltip` · `Skeleton` · `EmptyState` · `HanziBlock` · `PinyinText` · `ToneBadge` · `AudioButton` · `StreakBadge` · `LessonCard` · `QuestionCard` · `ReportFlag`. Mỗi component có: các biến thể, trạng thái (hover/focus/active/disabled/loading), tài liệu ngắn, test giao diện, và dùng **chỉ token**.

### 11.9 Quy tắc hiển thị chữ Hán – pinyin – tiếng Việt

- Thứ tự mặc định trong thẻ: **Chữ Hán (to) → pinyin → nghĩa tiếng Việt → Hán–Việt → ví dụ**. Người dùng bật/tắt từng lớp.
- Pinyin dùng thẻ `ruby` khi trên chữ, canh giữa từng âm tiết; không tự động xuống dòng giữa chữ và pinyin của nó.
- Luôn gắn `lang="zh-Hans"` cho chữ Hán, `lang="vi"` cho tiếng Việt.
- Chữ Hán bồi dưỡng: có nút **phát âm**, **thứ tự nét**, **tra**; chữ Hán phồn thể chỉ ở mục tham khảo, ghi rõ.

### 11.10 Công thức "xây một trang"

1. Ghi mục đích trang (một câu) và lời hứa liên quan (L1–L5).
2. Phác bố cục điện thoại trước; xác định **một việc chính**.
3. Chọn component từ `packages/ui`; nếu thiếu, **tạo component dùng lại** (có biến thể, trạng thái, test) trước.
4. Dùng token; không số viết tay.
5. Làm đủ **5 trạng thái** (11.7), i18n, truy cập (10.9).
6. Thêm test: component, E2E hành trình, ảnh chụp (12.5), axe.
7. Chụp ảnh ở 360/768/1280; zoom 200% và 400% tự kiểm.
8. Điền đầu ra vào `docs/friction-log.md` (số bước).

---

## 12. LUẬT KIỂM THỬ

### 12.1 Tháp kiểm thử

| Tầng          | Công cụ                  | Phủ                                                         |
| ------------- | ------------------------ | ----------------------------------------------------------- |
| Đơn vị (unit) | Vitest                   | Logic thuần: SRS, chấm, chọn câu, pinyin, schema, router AI |
| Nội dung      | Script + Vitest          | Toàn bộ gói nội dung (mục 7.6)                              |
| Component     | Vitest + Testing Library | Trạng thái, truy cập                                        |
| Hợp đồng/DB   | Vitest + Supabase local  | **RLS**, migration                                          |
| E2E           | Playwright               | Hành trình quan trọng (12.4)                                |
| Giao diện     | Playwright screenshots   | Trang chính × 3 kích thước × sáng/tối                       |
| Truy cập      | axe + kiểm thủ công      | Mọi trang                                                   |
| Hiệu năng     | Lighthouse CI            | Trang chính                                                 |

Quy tắc: **logic học có độ phủ ≥ 90%**, phần còn lại không đặt chỉ tiêu phần trăm máy móc nhưng **mọi bug sửa xong phải có test tái hiện**.

### 12.2 Cổng chặn trước khi gộp (CI)

`typecheck` → `lint` → `unit` → `content-check` → `component` → `e2e (smoke)` → `axe` → `build`. Bất kỳ bước nào đỏ thì **không gộp**. Kiểm thử chậm (ảnh chụp đầy đủ, hiệu năng) chạy hằng đêm/trước phát hành.

### 12.3 Kiểm thử nội dung

Chạy bộ kiểm tra ở mục 7.6 trên mọi gói. Ngoài ra: kiểm tra **mọi chữ trong lộ trình có hoạt ảnh nét và âm thanh** (hoặc cờ "chưa có" được ghi rõ), không có bài nào dẫn tới thẻ không tồn tại.

### 12.4 Hành trình E2E bắt buộc (smoke)

1. Khách mở app → làm xong câu đầu tiên (≤ 3 bước).
2. Đăng ký/đăng nhập → nhập tên → thấy lời chào đúng tên (ví dụ "Mutsugi") → vào Trang chủ.
3. Hoàn thành một bài → tiến độ lưu → thoát và quay lại thấy "Tiếp tục".
4. Phiên ôn tập: bắt đầu bằng 1 chạm → hoàn thành → thẻ lên lịch.
5. Tra từ bằng chạm vào chữ trong bài.
6. Báo lỗi nội dung từ một thẻ.
7. Mất mạng giữa bài → thông báo → có mạng → tiếp tục, dữ liệu không mất.
8. Xóa tài khoản và xuất dữ liệu.

### 12.5 Kiểm thử giao diện & truy cập

- Ảnh chụp chuẩn cho trang chính ở 360, 768, 1280 px, sáng/tối; so khớp với ngưỡng đã định; thay đổi có chủ ý phải **duyệt ảnh mới** trong cùng PR.
- axe không có lỗi mức nghiêm trọng/vừa; kiểm thủ công: chỉ dùng bàn phím, phóng 200%, trình đọc màn hình (NVDA/VoiceOver) cho hành trình 1–3.

### 12.6 Kiểm thử "mọi AI tắt" (chaos)

Một chế độ chạy E2E trong đó **mọi nhà cung cấp AI trả lỗi/timeout**. Hành trình 1–8 và Speaking Gym T1–T2 phải **vẫn xanh**; tính năng T3 phải hạ cấp theo bảng 8.4. Chạy ở **mỗi phase**; đỏ = không qua cổng.

### 12.7 Kiểm thử hiệu năng

Lighthouse CI trên Trang chủ, Học, Bài học, Ôn tập: đạt ngân sách ở mục 10.8; vượt ngân sách = lỗi.

### 12.8 Khi không có người kiểm thử thật

Chủ dự án làm một mình, nên phải **nói thật** về những gì đã/chưa kiểm:

1. **Tự dùng hằng ngày** (dogfooding): ghi nhật ký 3 dòng/ngày vào `docs/dogfood-log.md` (cản trở, bực mình, vui).
2. **Kịch bản nhân vật:** AI đóng vai mỗi nhóm ở mục 2 và đi qua hành trình theo kịch bản, ghi chỗ vướng. Kết quả gắn nhãn **"mô phỏng bởi AI, không thay thế người thật"**.
3. **Bộ kiểm thử xác định thay cho "cảm giác":** bảng số bước (4.2), ngân sách hiệu năng (10.8), tương phản (11.2), axe.
4. **Người thật dù ít:** trước cổng G4 (ra mắt rộng), nhờ **5–10 người thật** (bạn bè, người quen đúng nhóm mục tiêu) thử 15 phút trên điện thoại của họ, **ghi hình/ghi chú**; không có bước này thì **không được tuyên bố** "đã thử nghiệm với người dùng".
5. **Kênh phản hồi trong app:** nút báo lỗi nội dung và nút "Góp ý" luôn có mặt.

---

## 13. QUY TRÌNH LÀM VIỆC VỚI AI AGENT

### 13.1 Làn việc (lanes) để tránh dẫm chân

| Làn                  | Phạm vi sửa                                     | Không được chạm              |
| -------------------- | ----------------------------------------------- | ---------------------------- |
| **A: Nền tảng**      | `apps/web`, hạ tầng, CI, DB, RLS                | Nội dung học                 |
| **B: Giao diện**     | `packages/ui`, token, trang                     | Logic học, DB                |
| **C: Logic học**     | `packages/core`, `lang-zh`                      | UI                           |
| **D: Nội dung**      | `content/`, `content-schema`, kiểm tra nội dung | Code ứng dụng                |
| **E: AI**            | `packages/ai-router`, prompt                    | Nội dung đã `owner-reviewed` |
| **F: QA & Tài liệu** | test, `docs/`                                   | Code sản phẩm (chỉ báo lỗi)  |

Một phiên làm việc = **một làn, một task**. Cần chạm làn khác thì dừng, ghi vào `docs/handoff.md` và hỏi chủ dự án.

### 13.2 Chu trình một task

1. Đọc: Phụ lục B (task card), phần liên quan của file này, `docs/handoff.md`.
2. **Nêu kế hoạch ngắn** (3–7 dòng) + tiêu chí hoàn thành **trước khi** viết code.
3. Làm nhỏ, test cùng lúc.
4. Chạy cổng CI cục bộ (12.2).
5. Tự đối chiếu **DoD (13.8)** và checklist omotenashi nếu động tới UI (5.7).
6. Báo cáo cho chủ dự án (0.1.6); cập nhật `handoff.md`.

### 13.3 Điều AI **không được** làm

Tự đổi phạm vi/phase · thêm thư viện lớn không ADR · bịa nguồn/giấy phép/số liệu · tắt test để qua cổng · commit bí mật · sao chép nội dung có bản quyền · dùng "AI" giả (chọn ngẫu nhiên giả làm chấm điểm) · đổi giao diện mà không chạy ảnh chụp/axe · báo "xong" khi chưa chạy bằng chứng.

### 13.4 Mẫu báo cáo cuối task (AI → chủ dự án)

```
Task: <id> — <tên>
Đã làm: <2–4 dòng>
Bằng chứng: <lệnh + kết quả / ảnh / liên kết PR>
Chưa làm / rủi ro: <thẳng thắn>
Cần anh/chị quyết: <nếu có>
Tệp đã đổi: <danh sách>
```

### 13.5 Gói ngữ cảnh khi bắt đầu phiên mới

AI mới đọc theo thứ tự: file này (mục 0, mục liên quan) → `docs/handoff.md` → `docs/decision-log.md` → task card. Không đoán điều chưa được viết.

### 13.6 Quản lý phiên bản nội dung và dữ liệu

Gói nội dung có `version` (semver); đổi cấu trúc = nâng major và viết migration; đổi nội dung = minor/patch + ghi `CHANGELOG`. Dữ liệu người học không bao giờ bị mất khi nâng cấp gói (migration có test).

### 13.7 Xử lý sự cố

Có `docs/runbook.md`: (1) AI hỏng → bật L4 thủ công; (2) hết hạn mức DB/hosting → bật chế độ chỉ đọc + thông báo; (3) lộ bí mật → xoay khóa; (4) nội dung sai nghiêm trọng → ẩn bằng cờ trong vài phút; (5) khiếu nại dữ liệu cá nhân → quy trình xóa/xuất.

### 13.8 Definition of Done (một task/tính năng xong khi…)

- [ ] Đáp ứng tiêu chí của task card, không hơn không kém.
- [ ] Typecheck, lint, test, kiểm nội dung **xanh**; có test cho hành vi mới/bug đã sửa.
- [ ] 5 trạng thái giao diện (11.7), i18n, truy cập (10.9) nếu có UI.
- [ ] Số bước trong ngân sách (4.2), đã ghi `friction-log`.
- [ ] **Chạy được khi AI tắt** (12.6) nếu động tới AI/hành trình chính.
- [ ] Không có tuyên bố chưa có căn cứ trong giao diện/nội dung (1.4).
- [ ] Tài liệu/ADR/decision-log đã cập nhật; có bằng chứng đính kèm.

---

## 14. LỘ TRÌNH THEO PHASE, CỔNG KIỂM SOÁT & QUYẾT ĐỊNH

### 14.1 Bảng quyết định (chủ dự án chốt; mặc định là đề xuất)

| #   | Quyết định                          | Đề xuất mặc định                                                                                                                                                                                                          | Trạng thái         |
| --- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| D1  | Giữ code cũ hay làm lại?            | **Giữ repo và lịch sử, mở nhánh `rebuild/v3`, chuyển mã cũ vào `legacy/` (đóng băng), chỉ chuyển sang mã mới những phần qua audit R-03.** Lý do: tránh sa lầy sửa mã chứa tuyên bố không căn cứ, nhưng không mất tài sản. | Chờ chủ dự án      |
| D2  | Tailwind hay CSS variables thuần    | Tailwind đọc token từ `packages/ui`                                                                                                                                                                                       | ADR-001            |
| D3  | Hosting miễn phí                    | Cloudflare Pages/Vercel; **cần xác minh điều khoản gói miễn phí** (một số gói miễn phí giới hạn mục đích thương mại)                                                                                                      | needs_verification |
| D4  | Đăng nhập                           | Supabase Auth: email magic link + Google; **khách học được ngay**                                                                                                                                                         | Đề xuất            |
| D5  | Âm thanh mẫu                        | Thu giọng người thật cho lõi HSK 1–2; TTS tạm thời có nhãn "Giọng máy"                                                                                                                                                    | Chờ chủ dự án      |
| D6  | Cách xưng hô mặc định               | "Tớ – Cậu" (đổi được)                                                                                                                                                                                                     | Đề xuất            |
| D7  | Chế độ Nhí                          | Phase 5, **sau R-04** (pháp lý)                                                                                                                                                                                           | Đã quyết           |
| D8  | Giấy phép nội dung do dự án tự soạn | Chủ dự án chọn (ví dụ CC BY-NC-SA hoặc giữ bản quyền); phải chốt **trước** khi nhận nội dung từ người khác                                                                                                                | Chờ chủ dự án      |
| D9  | Nhà cung cấp AI ban đầu             | ≥ 3 nhà cung cấp miễn phí độc lập, xác minh điều khoản (8.3)                                                                                                                                                              | Chờ R-05           |
| D10 | Linh vật/nhân vật                   | Nhân vật **gốc** của dự án (không dùng hình tương tự nhân vật có bản quyền)                                                                                                                                               | Chờ chủ dự án      |

### 14.2 Phương pháp: "Khung xương đi bộ" (walking skeleton) rồi mở rộng theo chiều sâu

Trước hết dựng **một lát cắt mỏng đi xuyên toàn hệ thống** (khách mở app → bài đầu tiên → lưu tiến độ → ôn → tra từ → báo lỗi) bằng nội dung tối thiểu, đã có CI, kiểm thử, RLS, giao diện đúng token. Sau đó mới thêm nội dung và tính năng. Mỗi phase **kết thúc ở trạng thái phát hành được**.

### 14.3 Cố ý **chưa** làm

Học ngoại tuyến · ứng dụng native · thanh toán/gói trả phí · chat cộng đồng công khai · bảng xếp hạng công khai · hội thoại AI tự do cho trẻ em · ngôn ngữ thứ hai · "điểm HSK dự đoán" · nhận dạng chữ viết tay bằng AI · bất kỳ nội dung sao chép từ đối thủ.

### 14.4 Các phase và cổng

> Mốc thời gian **không** ghi cứng vì chủ dự án làm một mình. Mỗi phase chỉ kết thúc khi qua cổng. Ước lượng chỉ là ý tưởng: P0 vài ngày, P1 vài tuần.

---

#### PHASE 0 — Nền móng & quyết định → **Cổng G0**

**Mục tiêu:** biết chắc mình đang đứng ở đâu, chốt luật, dựng khung đúng.

**Công việc:**

- **R-01** Audit đối thủ bằng trình duyệt theo Phụ lục F (Duolingo, HelloChinese, Baolingo, Pleco, PandaBoo, Hanzii, Skritter, SuperChinese; tham khảo thêm app Nhật/Anh). Đầu ra: `docs/competitor-audit.md` + bảng số bước.
- **R-02** Trích số liệu HSK từ tài liệu chính thức → `docs/facts/hsk-facts.yml`.
- **R-03** Audit mã và nội dung cũ → `docs/legacy-audit.md` (mục 7.7); quyết D1.
- **R-04** Rà soát pháp lý (dữ liệu cá nhân, trẻ em, nội dung, điều khoản nhúng).
- **R-05** Xác minh nhà cung cấp AI/TTS/hosting miễn phí (điều khoản, hạn mức, cho phép dùng gì).
- **F-01** Dựng monorepo sạch, CI (typecheck, lint, test), `packages/ui` với token (11.2), kiểm tra tương phản.
- **F-02** Lưu file này và lưu trữ hai file cũ; tạo bộ tài liệu theo Phụ lục A.

**Cổng G0 (đạt hết):** CI xanh trên repo sạch · token & script tương phản chạy · `hsk-facts.yml` có nguồn · `legacy-audit` có quyết định · bảng quyết định D1–D10 đã chốt (hoặc có ngày chốt) · không còn tuyên bố chưa căn cứ trên bất kỳ trang công khai nào.

**Chủ dự án kiểm (20 phút):** đọc `competitor-audit.md` (phần "Jiayou làm gì khác"), `legacy-audit.md` (bảng giữ/bỏ), duyệt D1–D10.

---

#### PHASE 1 — Vòng học lõi (MVP, alpha riêng tư) → **Cổng G1**

**Mục tiêu:** một người học thật có thể bắt đầu từ số 0 và học đều đặn, **không cần AI**.

**Phạm vi:**

- Khách học ngay + đăng nhập (Supabase) + **màn hỏi tên gọi & lời chào** (5.2).
- Onboarding ≤ 5 màn (4.2).
- Lộ trình: **Pinyin & thanh điệu** (chặng nhập môn) + **chặng đầu HSK 1** (mục tiêu ban đầu: khoảng 8–10 bài; số lượng chốt sau R-02 và thực tế sản xuất nội dung).
- Vòng học (6.3), ôn SRS (ts-fsrs), tra từ cơ bản (CC-CEDICT + Hán–Việt), "Tiếp tục", Tiến bộ cơ bản có nhãn nguồn, báo lỗi nội dung.
- "Một phút văn hóa" cho mỗi bài.
- PWA cài đặt được + trang ngoại tuyến (6.1).
- Chủ đề sáng/tối, thang chữ, i18n.

**Ngoài phạm vi:** viết chữ, đọc dài, nghe/video, nói, thi, AI, Nhí.

**Cổng G1:** 8 hành trình E2E (12.4) xanh · "mọi AI tắt" xanh (không có AI nào để tắt, nhưng chế độ này vẫn phải chạy) · RLS có test · số bước trong ngân sách · axe sạch · ảnh chụp chuẩn · nội dung P1 ở trạng thái ≥ `owner-reviewed` · chủ dự án **dùng liên tục 7 ngày** và ghi dogfood-log.

**Chủ dự án kiểm (30 phút):** tự đi qua hành trình mới → đếm bước → xem 5 thẻ ngẫu nhiên (pinyin, Hán–Việt, câu tự nhiên?) → thử tắt mạng giữa bài.

---

#### PHASE 1.5 — Bản sắc thị giác & trải nghiệm "3 giây" → **Cổng G1.5**

**Điều kiện bắt đầu:** G1 CODE-COMPLETE (`pnpm g1:verify` xanh). Phase 1.5 không thêm tính năng học; nó làm lại LỚP TRÌNH BÀY và CẢM XÚC của những gì Phase 1 đã có. Phase 2 trở đi dùng giao diện mới.

**Mục tiêu:** người trẻ 15–30 tuổi mở app và trong 3 giây đầu muốn thử học. Cảm giác: tươi, năng động, thông minh, "xịn" — nhưng vẫn nói thật (1.4) và vẫn miễn phí thật.

**Quyết định ghi vào docs/decision-log.md (ngày thực hiện) — những mục cũ BỊ GHI ĐÈ:**

| Mục cũ                                            | Thay bằng                                                                               |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 11.1 điểm 2 (bản sắc ngọc bích + giấy sáng + mực) | Hướng "Tươi vui – năng động – giỏi giang" (xem 1.5.2)                                   |
| 11.2 bảng màu v3.0                                | Bảng màu mới (1.5.3); script `tools/check-contrast.ts` phải tái tạo từng tỉ lệ          |
| D10 (không linh vật ở P1)                         | CÓ linh vật: nhân vật gốc, rồng con (1.5.4)                                             |
| 11.1 điểm 1 ("ít thứ trên một màn hình")          | Vẫn "một việc chính mỗi màn", nhưng cho phép minh họa, màu, hoạt ảnh phục vụ việc chính |
| 5.4 "khoảnh khắc đáng nhớ"                        | Mở rộng bằng hoạt ảnh/linh vật (1.5.5)                                                  |

**Không đổi (ràng buộc cứng):** 1.2 (năm lời hứa), 1.4 (bảy điều không làm), 5.5 (streak nhẹ, không tội lỗi), 10.8 (ngân sách hiệu năng), 10.9 (WCAG 2.2 AA), 12.x (toàn bộ cổng kiểm thử), 14.3 (chưa làm bảng xếp hạng công khai, chat công khai).

##### 1.5.1 Quy trình bắt buộc (thiết kế trước, code sau)

1. **Phân tích tham chiếu** → `docs/design/reference-analysis.md`. Nếu có ảnh trong `docs/design/references/` thì đọc; học CẤU TRÚC (bố cục, nhịp, cách dẫn dắt, vi tương tác), KHÔNG chép hình, màu đặc trưng, nhân vật, câu chữ của ai (1.4.6). Ghi mỗi tham chiếu: điều đáng học / điều không làm vì vi phạm 1.4.
2. **Tạo 3 hướng thị giác** (mockup tĩnh HTML hoặc Design artifact) cho 3 màn: Trang chủ khách (màn đầu), Bản đồ học, Một câu hỏi trong bài. Mỗi hướng khác rõ về palette, hình khối, giọng linh vật. Lưu `docs/design/directions/`.
3. **Chọn hướng:** chủ dự án chọn 1 trong 3 (2 phút). Nếu không có phản hồi trong phiên, chọn hướng 1 và ghi vào decision-log. KHÔNG chặn tiến độ.
4. **Dựng design tokens + linh vật + bộ component** (1.5.6) trước khi sửa trang.
5. **Làm lại trang** theo thứ tự 1.5.7, mỗi trang xong chạy `g1:verify` (không được làm đỏ cổng G1).
6. **Kiểm "3 giây"** (1.5.8) và đóng cổng.

##### 1.5.2 Hướng thị giác (định hướng cho cả 3 mockup)

- **Dark-first, có chế độ sáng.** Nền tối sâu, màu rực làm điểm nhấn: người trẻ quen cảm giác app game/TikTok. Chế độ sáng ấm, không lạnh.
- **Hình khối mềm, dày, "chạm được":** bo góc lớn, nút có chiều sâu (viền đáy dày), thẻ nổi nhẹ. Cảm giác "bấm là sướng".
- **Chữ Hán là ngôi sao:** to, sắc, có hiệu ứng nhẹ (phát sáng nhẹ viền, nét vẽ ra khi vào bài đầu).
- **Mỗi cấp HSK một màu** (chỉ trang trí, luôn kèm nhãn chữ "HSK 1"... không dùng màu làm kênh duy nhất).
- **Giọng điệu năng động, tự tin, vẫn ấm** ("Tớ–Cậu"). Câu ngắn, có nhịp. Khen cụ thể (5.3), không nịnh.
- **Tuyệt đối không:** số liệu giả, "chỉ còn X suất", tim chặn học, đồng hồ đếm ngược, popup xin đánh giá che nội dung.

##### 1.5.3 Bảng màu (giá trị KHỞI ĐIỂM; AI phải chạy script tương phản và điều chỉnh cho đạt, rồi cập nhật bảng 11.2 trong cùng PR)

| Token (tối)                 | Hex khởi điểm         | Vai trò                                         |
| --------------------------- | --------------------- | ----------------------------------------------- |
| `--bg`                      | `#14102B`             | Nền "mực đêm"                                   |
| `--surface` / `--surface-2` | `#1F1A3D` / `#2A2452` | Thẻ / thẻ nổi                                   |
| `--ink-100`                 | `#F6F3FF`             | Chữ chính                                       |
| `--ink-400`                 | `#B9B2DE`             | Chữ phụ                                         |
| `--primary`                 | `#FF5A3C`             | Đỏ son–cam lửa: nút chính, điểm nhấn            |
| `--brand-violet`            | `#7C5CFF`             | Tím điện: nhấn phụ, tiến độ                     |
| `--gold`                    | `#FFC93C`             | XP, huy hiệu, sao                               |
| `--success` (jade)          | `#2DD4A0`             | Đúng, hoàn thành (giữ nét ngọc bích như dấu ấn) |
| `--info`                    | `#4CC9F0`             | Gợi ý, thông tin                                |
| `--danger`                  | `#FF6B81`             | Sai nhẹ nhàng, lỗi                              |

Chế độ sáng: nền giấy ấm (`#FFF9F2` làm điểm khởi), thẻ trắng, màu nhấn đậm hơn để chữ đạt 4,5:1. **Quy tắc:** chữ trên nút `--primary` chọn màu đạt ≥ 4,5:1 (có thể là chữ tối); mọi cặp chữ/nền, biểu tượng (≥ 3:1), viền điều khiển đều qua script. Màu thanh điệu giữ nguyên nguyên tắc 11.2 (kèm hình đường cong).

##### 1.5.4 Linh vật: rồng con (nhân vật GỐC)

- Tên tạm: **Tiểu Long 小龙** (đổi được trong `content/copy`). Rồng con chibi, thân màu son–cam, bụng vàng, sừng nhỏ, mắt to, thích cầm cọ/mực. Phải khác rõ mọi nhân vật có bản quyền; không dùng gấu trúc, không chép nhân vật của đối thủ. Ghi vào `docs/design/mascot.md`: mô tả, bảng tạo hình, ngày, nguồn tạo (tự vẽ/AI tạo có giấy phép rõ) — phục vụ mục D10 và Phụ lục E.
- **Trạng thái biểu cảm tối thiểu (8):** `idle`, `happy`, `cheer` (ăn mừng), `think`, `oops` (sai nhẹ, an ủi, không buồn thảm), `sleep` (giờ yên tĩnh), `wave` (chào), `focus` (đang làm bài).
- **Kỹ thuật:** SVG inline theo bộ phận (mắt chớp, đuôi vẫy, miệng) để hoạt ảnh bằng CSS/WAAPI; tổng ≤ 40 KB gzip cho cả bộ; có bản tĩnh khi `prefers-reduced-motion`. Không dùng thư viện hoạt ảnh nặng nếu chưa có ADR kèm số đo ngân sách JS.
- **Cơ chế thay được:** component `Mascot` nhận `state`; tài nguyên nằm trong `packages/ui/mascot/`. Nếu chủ dự án sau này có hình vẽ chuyên nghiệp, chỉ thay thư mục này, không sửa trang. Nói thật trong báo cáo: hình do AI vẽ SVG có thể chưa đạt chất lượng minh họa chuyên nghiệp; đây là bản chạy được.
- Linh vật KHÔNG: chặn học, hờn dỗi/ép streak, thay lời giải thích của bài. Chế độ Nhí dùng cùng nhân vật (Phase 5).

##### 1.5.5 Chuyển động & vi tương tác (làm vui, không làm chậm)

| Khoảnh khắc                | Hiệu ứng                                                                                   | Ràng buộc                                         |
| -------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Vào Trang chủ khách        | Tiểu Long `wave`, chữ Hán 人 vẽ nét rồi "biến hình"                                        | ≤ 1,2 s, bỏ qua được, có khung cuối tĩnh          |
| Chạm đáp án                | Nút lún xuống (≤ 120 ms), âm "tick" nhỏ nếu bật âm                                         | Âm tắt được, mặc định không tự phát khi vào trang |
| Đúng                       | Nút sáng `--success`, Tiểu Long `happy`, +XP bay lên, rung nhẹ                             | ≤ 200 ms phản hồi (11.5)                          |
| Sai                        | Rung ngang nhẹ + câu giải thích ngắn, Tiểu Long `oops`                                     | Không đỏ chói, không "Sai!" (5.3)                 |
| Chuỗi đúng liên tiếp       | Thanh combo đầy dần                                                                        | Không phạt khi đứt                                |
| Xong bài                   | Màn ăn mừng: pháo giấy nhẹ (canvas/CSS), tóm tắt "Cậu vừa học được…", XP, một phút văn hóa | Tối đa 1,5 s hoạt ảnh chính; nút "Tiếp" hiện ngay |
| Lên mốc (100 chữ, 500 từ…) | Huy hiệu mở khóa, linh vật `cheer`                                                         | Khiêm tốn, không che nút                          |
| Chuyển trang               | Chuyển mờ/trượt ngắn                                                                       | `fast/base` theo 11.5                             |

Mọi hoạt ảnh: tôn trọng `prefers-reduced-motion`, không gây chớp > 3 lần/giây, không làm INP > 200 ms, không làm CLS > 0,1.

Trò chơi hóa ĐƯỢC: XP, cấp độ người học, streak có "ngày nghỉ được phép" (5.5), tối đa 3 nhiệm vụ ngày bằng việc học thật, huy hiệu cosmetic. KHÔNG: tim chặn học, bảng xếp hạng công khai, số liệu cộng đồng giả.

##### 1.5.6 Bộ component & tài sản (packages/ui)

Cập nhật token (màu, bóng, bo góc, khoảng cách, thời lượng/easing chuyển động) rồi làm lại: `Button` (chiều sâu, trạng thái lún), `Card`, `ProgressBar` (có hiệu ứng nạp), `Chip`, `LessonNode` (nút trên bản đồ: khóa/đang học/xong/đã vàng), `QuestionCard`, `AnswerOption` (4 trạng thái), `FeedbackSheet` (đúng/sai), `XpBadge`, `StreakBadge`, `LevelChip`, `Mascot`, `CelebrationOverlay`, `HanziBlock` (glow + vẽ nét), `EmptyState` (có linh vật), `Toast`, `NavShell` (thanh dưới trên điện thoại; thanh bên có icon trên máy tính). Bộ icon: một bộ SVG nhất quán, giấy phép rõ, ghi nguồn. Mỗi component có biến thể, trạng thái, test, chỉ dùng token.

##### 1.5.7 Trang làm lại (thứ tự ưu tiên)

1. **Trang đầu cho khách** — "màn 3 giây": (a) một câu giá trị rõ ràng bằng tiếng Việt, (b) khối **demo chơi được ngay** (một câu hỏi thật của HSK 1, bấm là có phản hồi, không cần tài khoản), (c) Tiểu Long, (d) MỘT nút chính "Học thử 1 phút" + nút phụ "Đăng nhập", (e) chữ nhỏ trung thực: miễn phí, không paywall, nội dung đang ở trạng thái Thử nghiệm. KHÔNG số liệu cộng đồng nào nếu chưa có thật (L1).
2. **Bản đồ học (Học):** lộ trình dạng đường đi các nút `LessonNode`, màu theo cấp, nút "Tiếp tục" nổi bật, Tiểu Long đứng ở chỗ dừng.
3. **Màn bài học:** QuestionCard lớn, chữ Hán ngôi sao, thanh tiến độ, phản hồi sheet, màn ăn mừng.
4. **Trang chủ đã đăng nhập:** lời chào đúng Phụ lục D, thẻ "Tiếp tục", thẻ "Ôn tập hôm nay", streak/XP, nhiệm vụ ngày.
5. **Ôn tập, Tra từ, Tiến bộ (nhãn nguồn L1 giữ nguyên), Onboarding, Cài đặt (thêm tùy chọn "giảm chuyển động" và "âm thanh").**
6. Điều hướng: điện thoại thanh dưới 5 mục (11.6) có icon + nhãn; máy tính thanh bên có icon.

Không đổi hành vi nghiệp vụ, số bước (4.2), dữ liệu, RLS. Chỉ đổi trình bày và hoạt ảnh.

##### 1.5.8 Kiểm "3 giây" và cổng G1.5

**Danh sách kiểm quan sát được (trên 360 px, không cuộn):** thấy giá trị app trong một câu · thấy một thứ tương tác được · thấy MỘT nút chính nổi bật · thấy linh vật/chữ Hán có chuyển động nhẹ · không có số liệu không căn cứ · LCP ≤ 2,5 s.
**Kiểm với người:** nhờ ≥ 5 người thuộc nhóm 15–30 tuổi xem 5 giây rồi hỏi "app này làm gì, bạn có muốn thử không?" — ghi `docs/design/five-second-test.md`. Nếu chưa có người thật, ghi "chưa thực hiện"; có thể thêm kết quả mô phỏng bởi AI nhưng phải gắn nhãn "mô phỏng bởi AI, không thay thế người thật" (12.8). KHÔNG được tuyên bố "đã thử nghiệm với người dùng" nếu chưa có.

**Cổng G1.5 (đạt hết):**

- `pnpm g1:verify` vẫn PASS toàn bộ A–K trên giao diện mới (E2E 8 hành trình, AI-tắt, RLS, axe, Lighthouse, build).
- Ảnh chuẩn 360/768/1280 × sáng/tối được tạo lại và chủ dự án duyệt một lượt.
- Script tương phản chạy xanh với bảng màu mới; bảng 11.2 đã cập nhật.
- Hiệu năng trong ngân sách 10.8 (JS đầu ≤ 170 KB gzip, bộ linh vật ≤ 40 KB gzip).
- `prefers-reduced-motion`: mọi hoạt ảnh có bản tĩnh, có test.
- Danh sách kiểm 3 giây đạt trên 360 px.
- `docs/design/` có: reference-analysis, direction đã chọn, mascot.md, bảng tài sản + giấy phép từng icon/phông/hình.
- Không dùng/không chép hình, tên, nhân vật của đối thủ; linh vật là nhân vật gốc.
- Mọi tuyên bố trên giao diện còn căn cứ (1.4).

**Chủ dự án kiểm (15 phút):** xem 3 hướng và chọn một (nếu chưa chọn) → mở Trang đầu trên điện thoại, tự hỏi "3 giây có muốn bấm không" → đi hết một bài, xem phản hồi đúng/sai và màn ăn mừng → bật "giảm chuyển động" xem còn dùng được không.

#### PHASE 2 — Chữ Hán & Đọc → **Cổng G2**

**Phạm vi:** luyện viết (6.5), hoạt ảnh chữ tượng hình (M2) cho nhóm chữ nền (khoảng 30–50 chữ đầu), đọc phân cấp có chạm tra (6.7), mở rộng HSK 1 → HSK 2, tra từ nâng cao (họ hàng Hán–Việt, từ giả bạn).

**Cổng G2:** nét chữ có giấy phép đã xác minh · chấm nét xác định có test · bài đọc qua quy trình 7.6 · hiệu năng trong ngân sách · "mọi AI tắt" xanh.

---

#### PHASE 3 — Nghe, Video/Podcast & Speaking Gym → **Cổng G3**

**Phạm vi:** nghe từng câu, video/podcast nhúng hợp pháp có câu hỏi (7.4), Speaking Gym T1–T2, **AI router + T3** (nếu R-05 xác minh đủ nhà cung cấp), bộ nhớ đệm AI, trang `/admin/ai-health`.

**Cổng G3:** Speaking Gym T1 có nhãn "Đo được" đúng nghĩa · router có ≥ 3 nhà cung cấp, mạch ngắt có test · **"mọi AI tắt" xanh với T3 hạ cấp đúng** · bảng nhúng đã kiểm điều khoản · tài liệu quyền riêng tư cho dữ liệu ghi âm (không lưu ghi âm nếu không cần).

---

#### PHASE 4 — Trung tâm thi, củng cố & **ra mắt rộng** → **Cổng G4**

**Phạm vi:** mô phỏng cấu trúc đề (6.8) cho cấp có dữ kiện `verified`, xuất/xóa dữ liệu, chính sách riêng tư, trang "vận hành thế nào", theo dõi lỗi, runbook, kiểm thử với **5–10 người thật** (12.8), tối ưu hiệu năng, kiểm tra pháp lý (R-04).

**Cổng G4:** toàn bộ checklist omotenashi (5.7) · báo cáo thử nghiệm người thật có bằng chứng · Lighthouse đạt · không còn tuyên bố chưa căn cứ · hạn mức hạ tầng có cảnh báo · runbook đã diễn tập.

---

#### PHASE 5 — Chế độ Nhí, giao diện tiếng Anh, mở rộng nội dung → **Cổng G5**

**Phạm vi:** Chế độ Nhí (sau R-04), cơ chế đồng ý phụ huynh, giao diện tiếng Anh, mở rộng HSK 3–4+, đa dạng chủ đề (công việc, du học), thêm nội dung `expert-reviewed` nếu có người thật.

**Cổng G5:** không AI tự do với trẻ · không quảng cáo/liên kết ngoài trong chế độ Nhí · quy trình đồng ý phụ huynh được kiểm · nội dung Nhí qua kiểm duyệt riêng.

---

#### PHASE 6 — Cộng đồng nhẹ & hệ sinh thái → **Cổng G6**

**Phạm vi:** bạn bè/chia sẻ thẻ (tùy chọn), editor nội dung cho người đóng góp (dùng lại bộ kiểm tra 7.6), thử nghiệm gói ngôn ngữ thứ hai **chỉ khi** G5 đạt và có người học thật, API tra Hán–Việt (nếu giấy phép cho phép).

**Cổng G6:** thang kiểm duyệt cộng đồng · không rò rỉ dữ liệu · gói ngôn ngữ thứ hai chạy không đổi lõi.

---

### 14.5 Quy tắc nâng cấp phạm vi

Thêm tính năng ngoài phase hiện tại chỉ khi: (1) chủ dự án ghi vào `decision-log`, (2) bỏ ra một thứ có giá trị tương đương, hoặc (3) đẩy sang phase sau. **Mặc định là không thêm.**

---

## 15. HƯỚNG DẪN CHO CHỦ DỰ ÁN (HIỂU & QUẢN LÝ MỘT MÌNH)

### 15.1 Dự án trong một trang (so sánh với một nhà hàng)

- **Nội dung học** = nguyên liệu. Phải tươi, rõ nguồn, đúng giấy phép → quy trình ở mục 7.
- **Logic học (SRS, lộ trình)** = công thức nấu. Phải ổn định, ai nấu cũng ra cùng vị → `packages/core`, `lang-zh`.
- **Giao diện** = cách bày món và phục vụ. Phải đẹp, tiện, tận tâm → mục 5 và 11.
- **AI** = đầu bếp phụ. Có thì nhanh hơn, vắng thì nhà hàng vẫn mở → mục 8.
- **Kiểm thử và cổng** = kiểm tra vệ sinh trước khi mở cửa → mục 12, 14.
- **Bạn (chủ dự án)** = chủ quán: chọn thực đơn, duyệt món, quyết định khi có chuyện, không cần tự nấu từng món.

### 15.2 Mười câu hỏi chủ dự án nên hỏi AI sau mỗi task

1. Bằng chứng nào cho thấy nó chạy? (lệnh, ảnh, test)
2. Có làm gì ngoài phạm vi task không?
3. Nếu AI/mạng hỏng, người học còn đi tiếp được không?
4. Tuyên bố nào trên màn hình này _chưa có căn cứ_?
5. Người học thao tác bao nhiêu bước?
6. Còn thiếu trạng thái nào (rỗng, lỗi, ngoại tuyến)?
7. Dữ liệu cá nhân nào đi đâu?
8. Nguồn và giấy phép của cái mới thêm là gì?
9. Chỗ nào AI **không chắc**?
10. Việc gì tôi cần tự quyết mà bạn chưa hỏi?

### 15.3 Nhịp làm việc gợi ý (một mình)

- **Mỗi ngày:** dùng app 10 phút như người học; ghi 3 dòng dogfood.
- **Mỗi tuần:** chọn task theo phase; cuối tuần xem `friction-log`, danh sách báo lỗi nội dung, mức dùng hạn mức dịch vụ.
- **Mỗi cổng:** làm đúng phần "Chủ dự án kiểm" của phase (15–30 phút) trước khi cho phép sang phase kế.

### 15.4 Năm chỉ số sức khỏe dự án (nhìn là hiểu)

| Chỉ số                   | Ngưỡng ổn                                      |
| ------------------------ | ---------------------------------------------- |
| CI                       | Xanh trên `main`                               |
| Lỗi nội dung đang mở     | Giảm dần, không có lỗi nghiêm trọng quá 48 giờ |
| Số bước các luồng chính  | Trong ngân sách (4.2)                          |
| Hạn mức dịch vụ miễn phí | Dưới 70%                                       |
| Tuyên bố chưa căn cứ     | **0**                                          |

### 15.5 Khi mất phương hướng

Quay lại ba câu hỏi ở 1.5 và năm lời hứa ở 1.2. Tính năng nào không phục vụ lời hứa nào thì để lại.

---

## 16. RỦI RO CHÍNH & CÁCH XỬ LÝ

| Rủi ro                                          | Mức             | Xử lý                                                                                                                |
| ----------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------- |
| Làm một mình, kiệt sức, phạm vi phình           | Cao             | Phase nhỏ, cổng rõ, "mặc định là không thêm" (14.5), nội dung lõi ít mà chắc                                         |
| Nội dung sai (không có giáo viên thật)          | Cao             | Quy trình 7.6, nhãn trạng thái 7.5, nút báo lỗi, tìm người duyệt mẫu khi có thể, **không tuyên bố chuyên gia duyệt** |
| Bản quyền nội dung/âm thanh/phông               | Cao             | Bảng nguồn 7.3, audit 7.7, nhúng thay vì sao chép, ghi công                                                          |
| Gói miễn phí đổi điều khoản/hạn mức             | Cao             | Router nhiều nhà cung cấp, bộ nhớ đệm, trang minh bạch, ngưỡng cảnh báo, không phụ thuộc AI cho lõi                  |
| Pháp lý dữ liệu cá nhân/trẻ em                  | Trung bình–Cao  | R-04, thu thập tối thiểu, Nhí chỉ ở Phase 5                                                                          |
| Phát âm/thanh điệu "chấm điểm" sai gây hiểu lầm | Trung bình      | Chỉ gắn nhãn đo được thật (6.6); AI chỉ là nhận xét                                                                  |
| Số liệu HSK sai/đổi (chuẩn mới, ngày thi)       | Trung bình      | Sổ dữ kiện, chỉ hiển thị `verified` (7.2)                                                                            |
| Giao diện đẹp nhưng chậm                        | Trung bình      | Ngân sách hiệu năng (10.8), Lighthouse CI                                                                            |
| Phụ thuộc nhúng video/podcast bị gỡ             | Thấp–Trung bình | Lớp bọc, kiểm tra liên kết định kỳ, bài vẫn hiển thị nghĩa/câu hỏi khi video mất                                     |
| AI viết code sai/ lệch phong cách               | Trung bình      | Làn việc, DoD, cổng CI, báo cáo có bằng chứng                                                                        |

---

## PHỤ LỤC

### Phụ lục A — Tệp tài liệu bắt buộc tạo ở Phase 0

```
docs/
  Jiayou-Chinese-Master-Prompt.md     # file này (nguồn sự thật)
  decision-log.md                     # ngày · quyết định · lý do · người quyết
  handoff.md                          # trạng thái hiện tại, việc kế tiếp, vướng mắc
  friction-log.md                     # số bước các luồng chính, kèm ngày đo
  dogfood-log.md                      # nhật ký tự dùng
  review-log.md                       # ai duyệt nội dung nào, ngày nào (chỉ ghi người THẬT)
  legacy-audit.md                     # kết quả R-03
  competitor-audit.md                 # kết quả R-01
  runbook.md                          # xử lý sự cố (13.7)
  facts/hsk-facts.yml                 # sổ dữ kiện (7.2)
  adr/                                # quyết định kiến trúc
  _archive/                           # hai file cũ
```

### Phụ lục B — Mẫu task card

**B.1 Mẫu**

```
ID: <P1-007>
Làn: <A|B|C|D|E|F>
Tiêu đề: <động từ + kết quả>
Lời hứa phục vụ: <L1..L5>
Bối cảnh: <1–3 dòng, trỏ tới mục trong file này>
Phạm vi: <làm> / Ngoài phạm vi: <không làm>
Tiêu chí hoàn thành: <3–6 gạch đầu dòng đo được>
Test bắt buộc: <loại test>
Ngân sách bước/hiệu năng liên quan: <nếu có>
Bằng chứng cần nộp: <lệnh/ảnh>
Rủi ro/Điều chưa biết: <...>
```

**B.2 Ví dụ task card (rút gọn)**

```
ID: P1-003 · Làn B/C · "Màn hỏi tên gọi và lời chào"
Lời hứa: L5
Phạm vi: Màn nhập tên (1–24 ký tự), chọn xưng hô, lưu hồ sơ, lời chào ở Trang chủ.
Tiêu chí:
 - Nhập "Mutsugi" → Trang chủ hiện "Chào Mutsugi! Tớ chúc cậu thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!"
 - Tên chứa `<script>` được escape khi hiển thị; chuỗi chỉ gồm ký tự điều khiển bị từ chối.
 - Có "Bỏ qua" (dùng tên mặc định "bạn").
 - Đổi xưng hô trong Cài đặt có hiệu lực ngay.
Test: unit (làm sạch tên), component, E2E hành trình 2, axe.
```

**B.3 Danh sách chủ dự án duyệt một thẻ/bài nội dung (≤ 3 phút/thẻ)**

- [ ] Đọc to câu tiếng Trung, nghe có tự nhiên không?
- [ ] Pinyin đúng chữ, đúng dấu thanh, đúng biến điệu quen thuộc (không bắt buộc tả biến điệu nếu chưa dạy)?
- [ ] Nghĩa tiếng Việt chính xác, không dịch máy cứng nhắc?
- [ ] Hán–Việt đúng, có thật sự giúp nhớ? Có "từ giả bạn" cần cảnh báo?
- [ ] Câu hỏi chỉ có **một** đáp án đúng; đáp án nhiễu hợp lý?
- [ ] Âm thanh khớp nội dung?
- [ ] Nguồn/giấy phép đã ghi?
- [ ] Có câu nào mang định kiến hoặc văn hóa rập khuôn không?

Nếu không chắc → đánh dấu `needs_second_opinion`; **không** nâng lên `owner-reviewed`.

### Phụ lục C — Mẫu ADR

```
# ADR-NNN: <tên>
Ngày: · Trạng thái: đề xuất | chấp nhận | thay thế bởi ADR-XXX
Bối cảnh: <vấn đề, ràng buộc>
Các lựa chọn: <A, B, C và ưu/nhược>
Quyết định: <chọn gì, vì sao>
Hệ quả: <được gì, mất gì, khi nào xem lại>
```

### Phụ lục D — Ngân hàng lời chào & vi mô tả (mẫu `content/copy/greetings.vi.json`)

```json
{
  "address_styles": {
    "to_cau": { "i": "Tớ", "you": "cậu", "name_suffix": "" },
    "minh_ban": { "i": "Mình", "you": "bạn", "name_suffix": "" },
    "em_anh_chi": { "i": "Em", "you": "anh/chị", "name_suffix": "" },
    "toi_ban": { "i": "Tôi", "you": "bạn", "name_suffix": "" }
  },
  "first_greeting": "Chào {name}! {I} chúc {you} thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!",
  "morning": [
    "Chào buổi sáng, {name}! Hôm nay mình bắt đầu bằng một bài nhỏ nhé?"
  ],
  "evening": ["Tối rồi, {name}. Ôn nhẹ vài thẻ rồi nghỉ nhé?"],
  "welcome_back": [
    "Chào mừng {you} quay lại, {name}. Mình ôn nhẹ 5 thẻ trước nhé?"
  ],
  "wrong_answer": ["Gần đúng rồi! {hint}"],
  "system_error": [
    "Xin lỗi {you}, phần này đang trục trặc. {You} có thể ôn bài đã học trong lúc {I} sửa."
  ]
}
```

Chọn câu: `choose(seed = userId + yyyymmdd)` để **cùng ngày ra cùng câu**, test được. Tên người dùng luôn escape.

### Phụ lục E — Danh sách kiểm tra pháp lý & giấy phép (R-04, trước G4)

- [ ] Nguồn dữ liệu (CC-CEDICT, Unihan, nét chữ, Tatoeba…): đã đọc giấy phép gốc, ghi công đúng yêu cầu, xử lý share-alike.
- [ ] Phông chữ: giấy phép cho phép nhúng web.
- [ ] Nhúng video/podcast: đã đọc điều khoản của nền tảng; không tải về, không rehost.
- [ ] TTS/âm thanh: điều khoản về sử dụng và phân phối đầu ra.
- [ ] Nhà cung cấp AI: điều khoản về lưu trữ/huấn luyện dữ liệu; không gửi dữ liệu cá nhân.
- [ ] Chính sách quyền riêng tư và điều khoản sử dụng tiếng Việt; trang xuất/xóa dữ liệu.
- [ ] Dữ liệu cá nhân và trẻ em: đã rà theo quy định hiện hành của Việt Nam (**cần xác nhận văn bản và hiệu lực**; tìm tư vấn có chuyên môn nếu có thể).
- [ ] Không dùng tên/logo/nhân vật của bên khác.
- [ ] Giấy phép của chính dự án (D8) đã chọn.

### Phụ lục F — Giao thức audit đối thủ (R-01)

**Mục đích:** học cách thiết kế, đếm bước, tìm thừa/thiếu. **Không** sao chép nội dung, tài sản hình ảnh, âm thanh, dữ liệu.

**Phạm vi app:** Duolingo, HelloChinese, Baolingo (https://baolingo.app/vi/home), PandaBoo (xác định đúng app), Pleco, Hanzii, Skritter, SuperChinese; tham khảo: WaniKani, Bunpro, Mochi, LingoDeer, Busuu, Speak/ELSA, Language Reactor, một app tiếng Nhật và một app tiếng Anh nổi tiếng.

**Cách làm:** dùng trình duyệt thật (trang render bằng JS), tài khoản miễn phí tạo bằng email của chủ dự án, ghi màn hình hoặc chụp ảnh, đếm chạm. Không đưa dữ liệu thật của người khác vào. Không bẻ khóa/crawl hàng loạt nội dung.

**Luồng cần đi qua (mỗi app):** (1) mở lần đầu → bài đầu tiên; (2) onboarding; (3) một bài học đầy đủ; (4) ôn tập; (5) tra từ; (6) luyện viết chữ; (7) luyện nói; (8) trạng thái lỗi/mất mạng; (9) thông báo/streak; (10) trả phí/quảng cáo ở đâu, bao lâu hiện một lần.

**Bảng ghi (mỗi luồng):**

| Trường                                                  | Ghi |
| ------------------------------------------------------- | --- |
| App · luồng · ngày đo                                   |     |
| Số chạm/bước · thời gian                                |     |
| Bước thừa (không đổi kết quả)                           |     |
| Bước thiếu (gây bối rối)                                |     |
| Phản hồi: nhanh/rõ/nói thật?                            |     |
| Dark pattern?                                           |     |
| Điều đáng học                                           |     |
| Jiayou làm khác/tốt hơn thế nào, ngân sách bước đề xuất |     |

**Đầu ra:** `docs/competitor-audit.md` (bảng + 1 trang kết luận) và cập nhật ngân sách bước ở 4.2 nếu số liệu khác.

### Phụ lục G — Thuật ngữ

| Từ                    | Nghĩa                                                              |
| --------------------- | ------------------------------------------------------------------ |
| **SRS / FSRS**        | Ôn tập ngắt quãng; thuật toán lên lịch ôn dựa trên khả năng quên   |
| **RLS**               | Row Level Security: mỗi người chỉ thấy dữ liệu của mình trong DB   |
| **ADR**               | Bản ghi quyết định kiến trúc                                       |
| **Fact registry**     | Sổ ghi dữ kiện kèm nguồn và trạng thái xác minh                    |
| **Deterministic**     | Cùng đầu vào luôn cho cùng đầu ra, không ngẫu nhiên, không AI      |
| **Mạch ngắt**         | Tạm ngừng gọi một dịch vụ đang hỏng để không kéo cả hệ thống xuống |
| **Visual regression** | So ảnh chụp giao diện giữa các lần đổi để phát hiện lệch           |
| **Dogfooding**        | Tự dùng sản phẩm của mình hằng ngày                                |
| **Omotenashi**        | Tinh thần tiếp đãi: đoán trước nhu cầu, tận tâm, không đòi đáp lại |
| **Hán–Việt**          | Âm đọc chữ Hán trong tiếng Việt (學 → học)                         |
| **HSK**               | Kỳ thi trình độ tiếng Hán quốc tế                                  |

---

_Hết. Mọi thay đổi lớn đối với file này phải ghi vào `docs/decision-log.md`. Không sửa trực tiếp theo trí nhớ — sửa theo bằng chứng._
