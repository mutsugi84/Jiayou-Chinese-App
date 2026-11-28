# Phiếu review học liệu — Bài “Gọi món”

Phiếu này do agent chuẩn bị theo §2.7.2 bước 5 và §5.3 của `Jiayou-Chinese-Master-Prompt-SDLC.md` để giáo viên hoặc biên tập viên người thật duyệt. Phiếu **không** đánh dấu học liệu là đã duyệt; trạng thái chỉ chuyển sang `reviewed` khi người thật ký tên và ghi kết luận.

## Thông tin bài

| Trường | Giá trị |
|---|---|
| Tên bài | Gọi món |
| Revision | 2 |
| Định danh gói (pack id) | `jiayou-intro-order` · `schemaVersion` 1 |
| Đường dẫn học liệu | `content/zh/goi-mon-r2.json` |
| Audio | `/packs/goi-mon-r2.wav` (manifest trong cùng file, `packRevision` 2) |
| Trạng thái | **Chờ duyệt** (học liệu gốc đang `draft`) |
| Nguồn | Câu thoại gốc do dự án soạn; WAV tổng hợp bằng eSpeak NG Mandarin (`cmn`), chưa qua người có chuyên môn duyệt (xem `docs/source-registry.md`, `docs/licenses.md`) |

## Bảng kiểm nội dung

Mỗi dòng trích từ `content/zh/goi-mon-r2.json`. Cột cuối để trống cho reviewer ghi nhận xét.

| # | Mục học liệu | Câu / đoạn cần kiểm (Hán · Pinyin · Nghĩa Việt) | Điều cần xác nhận | Nhận xét của reviewer |
|---|---|---|---|---|
| 1 | Câu mẫu (`pack.sample`) | 请给我一碗面。 · Qǐng gěi wǒ yì wǎn miàn. · Cho tôi một bát mì. | Pinyin đúng ngữ cảnh chưa, nhất là biến điệu 一 trước 碗 (thanh 3) đọc `yì`; nghĩa tiếng Việt tự nhiên chưa; có đúng là câu mẫu dùng để dạy không. | |
| 2 | Lời thoại — nhân viên (`dialogue[0]`) | 您想吃什么？ · Nín xiǎng chī shénme? · Quý khách muốn ăn gì? | Pinyin `什么` ghi `shénme` (âm nhẹ) có chấp nhận được không; `您` dùng có phù hợp tình huống nhà hàng không; nghĩa tiếng Việt đúng sắc thái lịch sự chưa. | |
| 3 | Lời thoại — khách hỏi giá (`dialogue[2]`) và câu trả lời (`dialogue[3]`) | 一共多少钱？ · Yígòng duōshao qián? · Tổng cộng bao nhiêu tiền? — 一共十八块。 · Yígòng shíbā kuài. · Tổng cộng mười tám tệ. | Pinyin `一共` đọc `yígòng` (biến điệu 一 trước thanh 4) đã đúng chưa; `十八` là 18 khớp với đáp án nghe “1 cốc · 18 tệ” chưa; nghĩa “块 = tệ” có cần chú thích không. | |
| 4 | Audio so với transcript (`audioManifest`) | 4 cue: `0–3.02s`, `3.42–9.17s`, `9.57–12.69s`, `13.09–16.22s`; transcript 4 lượt ở mục 2–3 và `dialogue[1]` (请给我一碗面和一杯茶。 · Qǐng gěi wǒ yì wǎn miàn hé yì bēi chá. · Cho tôi một bát mì và một cốc trà.) | Nghe thử WAV: giọng tổng hợp có phát đúng từng câu transcript không; cue có khớp ranh giới từng lượt không; số cốc trà và tổng giá trong audio có đúng như transcript (một cốc trà, 18 tệ) không; `sha256`/`bytes` trong manifest có khớp file thật không. | |
| 5 | Đáp án và phản hồi (`pack.choices`, `answerId`, `answerPinyin`) | Đáp án đúng `two-teas`: 请给我两杯茶。 · Qǐng gěi wǒ liǎng bēi chá. · (Cho tôi hai cốc trà.) — phản hồi: “两杯 là hai cốc, còn 茶 là trà. Bạn đã chọn đúng món và số lượng.” | Pinyin đáp án `liǎng bēi chá` đúng chưa; phản hồi của cả ba lựa chọn (`one-tea`, `two-teas`, `two-noodles`) có rõ ràng, không gây hiểu nhầm, và không trộn câu dạy với câu đánh giá không; đáp án có khớp yêu cầu “hai cốc trà” của `prompt` không. | |

## Kết luận của reviewer

| Trường | Nội dung (để trống cho người thật điền) |
|---|---|
| Họ tên reviewer | |
| Vai trò (giáo viên Việt / người bản xứ / biên tập viên / chuyên gia khảo thí) | |
| Ngày review | |
| Kết luận (Đạt / Cần sửa / Không duyệt) | |
| Ghi chú / mục cần sửa (nếu có) | |

Khi có kết luận, cập nhật `ReviewRecord{reviewer, role, date, verdict}` và vòng đời nội dung theo `docs/rules/CONTENT.md`. Chưa có người thật ký tên thì giữ nguyên trạng thái **Chờ duyệt**.