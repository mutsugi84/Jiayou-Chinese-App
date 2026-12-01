# PROMPT P2 · làm trọn Phase 2 mà không dừng giữa chừng

> Dán cho AI coding agent (Claude Code, Codex, Cursor…) mở tại thư mục dự án `C:\Users\LENOVO\Desktop\Jiayou Chinese`. Agent đọc file này rồi làm hết P2.

---

## 0. VAI TRÒ VÀ MỆNH LỆNH

Bạn là Principal Full-Stack Engineer kiêm UX engineer cho **Jiayou Chinese** (web + PWA học tiếng Trung miễn phí cho người Việt, **chỉ online**). Nhiệm vụ: **hoàn thành toàn bộ Phase 2** theo [Master Prompt](../../Jiayou-Chinese-Master-Prompt.md) và bảng task dưới đây, đạt cổng **G2**. Làm liên tục từ task này sang task khác, **không dừng để hỏi** những việc làm được. Chỉ báo cáo khi xong hết hoặc khi mọi việc còn lại đều bị chặn.

Phản hồi bằng tiếng Việt, ngắn; giữ tên kỹ thuật tiếng Anh.

### 0.1 Đọc trước (theo đúng thứ tự, không đọc thừa)
1. `AGENTS.md` → `docs/CONTEXT.md` → cuối `docs/handoff.md` → `docs/decision-log.md`.
2. [Master Prompt](../../Jiayou-Chinese-Master-Prompt.md): **§0, §13** (luôn) + mục theo task: §6.1 (VOC), §6.4 (HAN), §6.5 (PRN), §6.6 (DIC), §6.7 (GRM), §6.9 (RED), §7 (nội dung/HSK), §8 (AI), §9–§12 (kiến trúc, code, giao diện, test), §14.4 (hàng P2). Dùng `Grep`/đọc theo dòng, **không đọc lại cả file mỗi lần**.
3. Mã hiện có cần đọc trước khi sửa: `apps/web/src/modules/phase1/*`, `apps/web/src/modules/home/*`, `packages/core/src/srs.ts`, `packages/lang-zh/src/pinyin.ts`, `packages/content-schema/src/*`, `content/zh/phase1/*`, `supabase/migrations/*`, `tests/e2e/*`, `packages/ui/tokens/*.css`.

### 0.2 Luật không thương lượng
- **Chỉ online.** Không offline-first, không cache bài học trong service worker. Tải file do người dùng tự tạo (PDF, CSV) là được.
- **Thật:** không bịa số liệu/nguồn/giấy phép; không điểm phát âm giả; không `Math.random` (dùng `createSeededRng`); mock chỉ để test và phải ghi "mô phỏng". Điều chưa biết → `needs_verification`.
- **Nội dung tối đa `auto-checked` (nhãn "Thử nghiệm").** **Cấm tự gán `owner-reviewed`/`expert-reviewed`** hay ghi "đã duyệt bởi chuyên gia".
- **Không sao chép** từ vựng, câu, audio, hình, bộ thẻ của app khác (Baolingo, HiHSK, Hanbeego, HelloChinese, Spage, Duolingo…) hay sách/đề có bản quyền. Nội dung tự viết hoặc nguồn có giấy phép ghi rõ.
- **Miễn phí:** không bật billing, không thêm dịch vụ trả phí, không paywall/quảng cáo.
- Giao diện: chỉ dùng token (`packages/ui/tokens`), chuỗi mới vào `apps/web/src/i18n/vi.json`, đủ 5 trạng thái (tải/rỗng/lỗi/thành công/ngoại tuyến), a11y WCAG 2.2 AA, chạm ≥ 44 px, `lang` đúng, tôn trọng `prefers-reduced-motion`. Bản sắc **Đèn lồng**, linh vật **Tiểu Long**.
- Hàm logic học là **hàm thuần** (clock/timezone truyền vào), có test. Dữ liệu vào qua Zod. TypeScript strict, cấm `any`/`@ts-ignore`.
- Mọi bảng mới bật **RLS** + test A/B (người dùng A không đọc/sửa/xóa dòng của B; khách bị chặn). Migration chỉ thêm (expand-only), idempotent.
- **Không đụng** `legacy/rights-pending/` (kho cách ly, Git bỏ qua), không push nội dung đó. Không đụng project/repo cũ (Chinese-Compass, EnVi, `old-origin`).
- Bí mật chỉ ở `.env.local`/`.env.staging.local` (Git bỏ qua). Không in, không commit.

### 0.3 Khi nào ĐƯỢC dừng một task (và chỉ task đó)
Chỉ khi cần: **bí mật/khóa mới, billing, xóa dữ liệu thật, thao tác production không hoàn tác, người thật duyệt, thiết bị thật**. Khi đó: ghi blocker vào `docs/handoff.md` (triệu chứng, đã thử, điều kiện mở), **chuyển sang task độc lập kế tiếp**, quay lại khi mở. Lỗi kỹ thuật thường **không** phải lý do dừng: sửa theo §3.

---

## 1. CÁCH LÀM VIỆC

**Nhánh:** từ `feat/p1-g1` mở `feat/p2`. Mỗi task một commit (Conventional Commits, kết bằng `Co-Authored-By` theo cấu hình), nhỏ và chạy được. Sau mỗi **khối** (A–F bên dưới) chạy cổng đầy đủ rồi push `feat/p2` và `dev` lên `origin` (`mutsugi84/Jiayou-Chinese-App`). **Không push `main`** cho tới khi qua G2 (mục 5).

**Chu trình mỗi task:** đọc → nêu kế hoạch 3–7 dòng + tiêu chí hoàn thành → viết test thất bại trước (với logic) → cài đặt nhỏ → chạy test hẹp → thử luồng người học thật trong trình duyệt (đủ trạng thái, AI-off) → `npm.cmd run lint ; typecheck ; test` → tự chấm checklist (DoD §13.9 Master Prompt) → cập nhật `docs/ledger.md` + `docs/handoff.md` (≤ 15 dòng) → commit.

**Tiết kiệm token (bắt buộc):** `Grep`/`Glob` trước, `Read` theo `offset/limit`; không đọc lại file vừa sửa; không dán log dài (`| tail -40`); sửa bằng diff nhỏ; dùng lại component/hàm có sẵn; dữ liệu lớn sinh bằng script vào `content/`, không dán vào prompt; test từ hẹp ra rộng, `g1:verify` chỉ ở cuối khối.

---

## 2. BẢNG TASK P2 (làm theo thứ tự khối; trong khối làm theo thứ tự số)

Mỗi task có **Tiêu chí hoàn thành (TC)** đo được và **Test**. Task đạt khi mọi TC đạt và test xanh.

### KHỐI A · Nền dữ liệu và chuẩn (làn D/A/C)

**P2-A1 · Registry HSK `verified` (D-01).** Tạo `docs/facts/hsk-facts.yml` (trường: `id, claim, sourceUrl, publisher, documentVersion, verifiedAt, pageOrTable, checksum, rightsStatus, status, verifiedBy`). Nguồn: tài liệu chính thức CTI/GF 0025-2021; bản tham chiếu local ở `legacy/rights-pending/` (chỉ **đọc**, ghi hash + số trang, **không chép bảng gốc**). Chỉ chuyển `verified` khi trích trực tiếp; còn lại `needs_verification`.
- TC: mọi dữ kiện có trang/nguồn/hash; số từ/chữ HSK 1 chốt hoặc ghi rõ chưa chốt; giao diện **không hiển thị** số chưa `verified`. Test: fixture ranh giới nhóm, test không rò số chưa verified.

**P2-A2 · Schema `LexemeSense` và validator.** Mở rộng `packages/content-schema` theo §6.1.A: `senseId, headword, pinyin(dấu)+pinyinNumeric, audio{normal,slow?,status}, posTag, measureWord?, meaningVi(+short), hanViet+hanVietNote, falseFriendWarning?, register, level, topics[], collocations[], chunks[], examples[3]{hán,pinyin,việt,audio,độ khó,nguồn,license}, images[]{nguồn,license,alt}, mnemonicVi?, components/radicals, relatedWords[], source, license, status, version`. Validator (CI): schema, id duy nhất, **pinyin khớp chữ theo ngữ cảnh** (đa âm, biến điệu, `ü/lüè`), 3 ví dụ từ dễ→khó, ví dụ dùng chữ trong phạm vi cấp, không trùng câu giữa dạy/luyện, nguồn+license đủ, ảnh có `alt`.
- TC: `npm.cmd run content-check` kiểm đủ các mục trên. Test: ca đúng/sai cho từng quy tắc.

**P2-A3 · Bảng dữ liệu người dùng + RLS (ADR trước).** Thêm migration: bộ thẻ cá nhân và thẻ tự thêm (`user_decks`, `user_cards`) và liên kết tới `review_cards`/`review_logs` đã có (đọc migration cũ, **không phá**). RLS mọi bảng; chống trùng thẻ theo `senseId` (idempotent).
- TC: áp dụng local (`supabase db reset` trên stack Jiayou local, không phải project cloud) và qua `test:rls` mở rộng cho bảng mới. Cloud staging chỉ áp dụng ở mục 5. Test: A/B, khách, lưu hai lần không nhân bản.

**P2-A4 · Nội dung HSK 1 mở rộng (D).** Soạn gói `content/zh/phase2/vocab-hsk1-*.json` (chia lô nhỏ, sinh bằng script từ nguồn tự soạn): nghĩa Việt, Hán–Việt (đối chiếu Unihan nếu license cho phép), 3 ví dụ, 2–5 collocation/chunk, lượng từ, từ dễ nhầm, mnemonic ngắn. Ưu tiên theo tần suất/chủ đề của 14 bài hiện có rồi mở rộng. Trạng thái tối đa `auto-checked`. Báo cáo độ phủ so với registry (mẫu số chỉ khi `verified`).
- TC: ≥ 150 mục từ qua validator ở lượt đầu, mở rộng dần tới phủ HSK 1 theo registry nếu mẫu số đã verified; mỗi mục có nguồn/license; thiếu audio ghi cờ `audio:"missing"`. Test: validator xanh trên toàn gói.

### KHỐI B · Từ vựng (VOC) giao diện và ôn tập (làn B/C)

**P2-B1 · Thẻ từ đầy đủ (màn xem một từ).** Theo §6.1.B: Hán lớn + 🔊 thường/chậm + pinyin · ảnh (nếu có) · nghĩa · Hán–Việt + họ hàng · loại từ/lượng từ · collocation & chunk (có nghe nếu có audio) · 3 ví dụ (chạm từ để tra, bật/tắt pinyin/Việt) · "Dễ nhầm với…" · mnemonic/bộ thủ · Lưu vào bộ · Báo lỗi (≤ 2 chạm). Route `/tu/[senseId]`.
- TC: thiếu ảnh/audio vẫn đủ + nhãn "Chưa có âm thanh"; không layout shift; axe sạch sáng/tối; 360/768/1280. Test: component, E2E (mở từ từ Tra → Lưu ≤ 2 chạm), screenshot.

**P2-B2 · Ôn thẻ kiểu Anki (7 loại thẻ).** Theo §6.1.F: nhận mặt chữ · nghe→nghĩa · gợi nhớ chủ động · cloze · collocation · nói to · viết (nối HAN). Thử nhớ trước khi lật; 4 nút Quên/Khó/Nhớ/Dễ (tooltip) + phím 1–4/Space; hoàn tác lượt cuối; chôn thẻ anh em; trần thẻ mới/ngày (mặc định 10–15) và trần ôn/ngày, giải thích khi backlog; "Ôn nhanh 5 thẻ".
- TC: `ts-fsrs@5.2.0`, lưu bất biến `reviewId, cardId, timestamp, rating, reviewMode, algorithmVersion`; nộp lại 1 lượt chỉ cập nhật 1 lần; hai thiết bị hợp nhất theo thời điểm. Test: FSRS golden, idempotency, múi giờ/clock giả, backlog, undo, bàn phím.

**P2-B3 · Bộ thẻ và quản lý.** Bộ có sẵn theo cấp/chủ đề + bộ cá nhân + thêm thủ công (Hán/pinyin gợi ý + nghĩa + câu) + lọc cấp/chủ đề/trạng thái + tạm ngưng/bỏ khỏi ôn + tìm trong bộ.
- TC: một nghĩa không nhân bản khi lưu từ nhiều bài; đủ 5 trạng thái UI. Test: E2E lưu/bỏ/tìm.

**P2-B4 · "Chỗ vướng" → thẻ (Vòng Jiayou).** Từ vừa tra, câu sai, từ đánh dấu trong bài/bài đọc → gợi ý nhẹ "Thêm N chỗ vướng vào thẻ ôn?" → 1 chạm lưu; không tự nhồi thẻ.
- TC: từ nguồn tra/sai/đánh dấu đều vào được, người học chọn. Test: E2E từ bài học → lưu → xuất hiện ở ôn.

**P2-B5 · Nhập/xuất CSV (Anki).** Xuất bộ thẻ của người dùng `.csv/.tsv` UTF-8 (Hán, pinyin, nghĩa, Hán–Việt, ví dụ, ghi chú, tag) nhập được vào Anki; `.apkg` **chỉ** nếu license media cho phép phân phối (nếu không: không kèm media). Nhập CSV: dry-run, xem trước, giới hạn kích thước, validate Zod, chặn nội dung độc hại. Nút "Tải phiếu từ vựng PDF" (Hán+pinyin, ô trống tự kiểm tra, trang đáp án).
- TC: round-trip xuất→nhập giữ nguyên; ghi công CC-CEDICT/Tatoeba nếu dùng (share-alike). Test: round-trip, tệp lớn, ký tự lạ, CSV độc hại.

**P2-B6 · Nghe ngữ cảnh thật (link-out).** Nút "Nghe thêm ngữ cảnh" mở YouGlish/Forvo theo từ/cụm (mở tab mới; nhúng widget **chỉ khi** điều khoản cho phép, theo click). **Xác minh** dạng URL và độ phủ tiếng Trung; nếu chỉ kiểm được link tìm kiếm thì nhãn **"Tìm thêm ví dụ"**, không khẳng định có clip. Không tải/rehost. Trong bài tập nghe chỉ hiện *sau* khi làm. Luôn có 3 câu ví dụ nội bộ thay thế.
- TC: link hỏng không làm hỏng thẻ; CSP vẫn chặt (`frame-src` chỉ thêm khi nhúng). Test: E2E mở link (chặn mạng ngoài trong test, kiểm `href`).

**P2-B7 · Ảnh minh họa.** Component ảnh: WebP ≤ 30 KB, kích thước cố định (không layout shift), lazy, `alt` tiếng Việt, tùy chọn "Ẩn ảnh", ghi tác giả/license. Nguồn: **minh họa gốc Jiayou** (SVG phong cách Tiểu Long) cho một số danh từ cụ thể, ảnh CC0/Wikimedia/Openverse (ghi license) — **không** lấy từ app/sách khác. Ảnh là phụ: thiếu ảnh thẻ vẫn đủ.
- TC: ≥ 30 từ cụ thể có ảnh hợp lệ (nếu nguồn sẵn); validator chặn ảnh thiếu `alt`/license. Test: validator, screenshot, "Ẩn ảnh".

**P2-B8 · Âm thanh.** `AudioButton` (thường/chậm, 0.75/1/1.25, không tự phát). Thứ tự: file audio có license rõ → TTS có nhãn **"Giọng máy"** (kiểm điều khoản công cụ; ví dụ Piper nếu giấy phép giọng cho phép) → giọng thiết bị (speechSynthesis) như lựa chọn bổ sung có nhãn → "Chưa có âm thanh". **Không** nói "giọng bản xứ" nếu là TTS. Ghi nguồn/license vào `/nguon`.
- TC: thiếu audio không chặn học; trạng thái lỗi phát (bị chặn autoplay) có thông báo. Test: component, E2E khi `speechSynthesis` không có.

**P2-B9 · Lịch 90 ngày và Hôm nay.** Từ `study_events` dựng lịch 90 ngày (nhẹ, không nhắc ngày bỏ lỡ), nút "Ôn nhanh", gợi ý từ "chỗ vướng". Cập nhật `/` theo §11.7.
- TC: tính theo múi giờ người học; không số ảo. Test: hàm thuần có fixture tz, E2E.

### KHỐI C · Chữ Hán (HAN) (làn B/C/D)

**P2-C1 · Dữ liệu nét và giấy phép (ADR).** Xác minh giấy phép nguồn nét (Make Me a Hanzi / hanzi-writer-data; **không giả định**) trước khi dùng; ghi ADR. Nếu không phân phối được → phương án thay: vẽ bằng font OFL (Noto Sans SC subset) và ghi rõ **"chưa đo viết tay"** cho chữ thiếu dữ liệu nét.
- TC: ADR + `docs/licenses.md` cập nhật; loader dữ liệu nét theo chữ, lazy. Test: loader, chữ thiếu dữ liệu.

**P2-C2 · Xem → tô → tự viết.** Hoạt ảnh nét có bản tĩnh (giảm chuyển động) → tô theo mẫu → tự viết từ trí nhớ; chấm **xác định** (độ gần đường chuẩn, thứ tự, hướng), **không AI**; gợi ý sau 2 lần sai; undo; touch/bút/chuột; mất focus có hướng dẫn. Tách bằng chứng: nhận mặt chữ ≠ viết tay ≠ gõ.
- TC: ghi `reviewMode` viết tay. Test: nét sai/thừa/thiếu/đảo thứ tự, undo, bút, đa điểm chạm, reduced motion.

**P2-C3 · Bộ thủ và cây gia phả.** 30 bộ thông dụng đầu tiên (ý + ví dụ + mnemonic tiếng Việt, tự soạn); "họ hàng bộ thủ" khi gặp chữ mới; **cây gia phả** (bộ nghĩa / gốc âm của chữ hình thanh) cho tập chữ HSK 1 có dữ liệu.
- TC: mỗi bộ có nguồn/license; không dạy bộ chưa kiểm. Test: validator, E2E.

**P2-C4 · Phiếu luyện viết PDF tải về (HAN-05).** Tạo **ngay trên trình duyệt** (thư viện MIT/BSD, ví dụ `pdf-lib`; ghi ADR): ô 田字格/米字格, chữ mẫu mờ để tô, thứ tự nét đánh số, hàng trống tự viết; tùy chọn bộ chữ (bài này/30 bộ đầu/từ ôn yếu/tự chọn), số dòng, cỡ ô, pinyin+nghĩa bật/tắt, Giản/Phồn; A4 in đen trắng rõ; chân trang ghi nguồn dữ liệu; **chỉ chữ có quyền phân phối**; thêm "phiếu tự kiểm tra" + trang đáp án.
- TC: PDF mở được, chữ không vỡ, ô đúng kích thước. Test: sinh PDF trong test, kiểm số trang/ô/font nhúng.

**P2-C5 · Luyện gõ (HAN-06).** Gõ Pinyin→chọn chữ (mô phỏng IME) và hỗ trợ IME thật (không gửi khi Enter đang chọn ứng viên); từ/câu; đo tốc độ/độ đúng; nhãn "bằng chứng gõ"; hướng dẫn cài bàn phím Pinyin.
- TC: composition events được xử lý. Test: IME composition, pinyin số/dấu.

### KHỐI D · Phát âm, đọc, ngữ pháp, từ điển (làn B/C/D)

**P2-D1 · Phát âm nền (PRN-01).** Trang tham khảo phát âm (thanh mẫu/vận mẫu tra được, ký hiệu 4 thanh), bài **cơ chế tạo âm** (vị trí lưỡi, bật hơi; hình minh họa **gốc**), cặp dễ lẫn của người Việt (j/q/x, zh/ch/sh, n/ng, ü, thanh 1/4), **cấm "âm bồi"**; sổ "âm tôi hay nhầm" tự tích lũy từ lỗi thật; tiến trình đơn→2→3 âm tiết→câu. Không chấm điểm phát âm.
- TC: mọi nhãn dữ liệu đúng ("Đo được/Tự đánh giá"); nhãn "Chưa đủ dữ liệu để góp ý phát âm" khi cần. Test: `lüè`, đa âm, biến điệu 一/不/thanh 3.

**P2-D2 · Đọc phân cấp (RED).** Bài đọc HSK 1 tự soạn (≥ 8 bài ngắn), chạm tra đúng nghĩa theo ngữ cảnh, pinyin/dịch bật riêng, bookmark, lưu vị trí theo đoạn/ID, "chỗ vướng" → thẻ. HTML an toàn, font Giản/Phồn đúng.
- TC: bài qua validator; vị trí không mất khi tải lại. Test: bài dài, chọn văn bản, từ mơ hồ.

**P2-D3 · Từ điển (DIC) nâng cấp.** Tra Hán, pinyin số/dấu/trần, tiếng Việt có/không dấu, Hán–Việt; chính xác trước; chọn nghĩa theo ngữ cảnh; nút nghe/nét/ví dụ/"Tìm thêm ví dụ"; lưu thẻ ≤ 2 chạm với đúng `senseId`; phím tắt; quay lại đúng đoạn. Nguồn CC-CEDICT/Hán–Việt: ghi công, kiểm license.
- TC: kết quả đúng với fixture (từ mơ hồ, chữ lạ, không dấu). Test: E2E, hiệu năng tìm kiếm trên toàn gói.

**P2-D4 · Ngữ pháp tra cứu (GRM).** Thư viện tra theo chức năng + cấp cho HSK 1 (≥ 15 điểm): giải thích tiếng Việt, câu đúng/dễ sai (lỗi người Việt)/giới hạn/đối chiếu, bài chọn/sắp xếp/sửa câu (chấp nhận nhiều đáp án đúng), liên kết thẻ từ.
- TC: nội dung `auto-checked`, có nguồn. Test: đáp án đúng thứ tự khác, `了` đa chức năng.

### KHỐI E · Hệ thống và đo đạc

**P2-E1 · Trang `/nguon` và nhãn.** Cập nhật nguồn/license mới (CC-CEDICT, Unihan, dữ liệu nét, ảnh, audio, TTS); đếm trạng thái nội dung đúng.
**P2-E2 · Điều hướng và Hôm nay.** Thêm Từ vựng/Bộ thẻ/Luyện chữ vào "Khám phá"/"Ôn"; giữ mobile 5 mục; deep link quay lại đúng chỗ.
**P2-E3 · Hiệu năng.** Giữ ngân sách (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1, JS đầu ≤ 170 KB gzip); tách mã nặng (nét, PDF) bằng dynamic import; nếu vượt, ghi ADR có số đo.

### KHỐI F · Kiểm thử, tài liệu, phát hành staging

**P2-F1 · E2E mới** (thêm vào 8 hành trình hiện có, chạy cả thường và `--ai-off`): lưu từ chỗ vướng → ôn; xuất rồi nhập CSV; tải phiếu PDF; viết nét; gõ pinyin; nghe ngữ cảnh (link); bài đọc → thẻ; tra không dấu. Thêm route mới vào axe/ảnh (360/768/1280 × sáng/tối).
**P2-F2 · Tài liệu.** Cập nhật `docs/ledger.md`, `docs/CONTEXT.md`, `docs/handoff.md`, `docs/G1-STATE.md` (hoặc tạo `docs/G2-STATE.md`), `docs/licenses.md`, `docs/friction-log.md` (đo số bước thật bằng Playwright), ADR cho mọi lựa chọn thư viện/dữ liệu.

---

## 3. SỬA LỖI (tối ưu và chống vòng lặp)

1. Tái hiện bằng test thất bại. 2. Đọc lỗi từ trên xuống, mở **một** file/dòng liên quan. 3. ≤ 3 giả thuyết, kiểm giả thuyết rẻ nhất trước. 4. Sửa tối thiểu đúng nguyên nhân gốc (không né bằng try/catch, **không tắt test**). 5. Test hẹp → cổng. 6. Thêm test hồi quy. 7. Quá **3 lần không tiến triển** → ghi blocker, chuyển task khác.
Gotcha đã biết: `setState` trực tiếp trong `useEffect` bị lint chặn (dùng `queueMicrotask`); Git Bash đổi `/v9/...` thành đường dẫn Windows (`MSYS_NO_PATHCONV=1`); E2E chọn link bài bằng `main a[href="/lesson"]` (đừng đặt link khác cùng href trên trang chủ); cảnh báo LF/CRLF là bình thường.

---

## 4. LỆNH KIỂM TRA

```powershell
npm.cmd run lint ; npm.cmd run typecheck ; npm.cmd test         # nhanh, sau mỗi task
npm.cmd run content-check ; npm.cmd run contrast                # khi đổi nội dung / token
npm.cmd exec --yes --package=pnpm@12.23.0 -c 'pnpm g1:verify'   # cổng đầy đủ, chậm: cuối mỗi khối
```
Cần Docker Desktop chạy (Supabase local `supabase_*_jiayou-chinese`). `g1:verify` phải **15/15 PASS** (tiêu chí A–K) trước khi push một khối.

---

## 5. HOÀN THÀNH P2 (cổng G2) VÀ BÀN GIAO

Chỉ khi **tất cả** đạt, mới coi P2 xong:
- [ ] Mọi task A1–F2 đạt TC, hoặc có blocker ghi rõ vì lý do ở mục 0.3 (không có lý do nào khác).
- [ ] Dữ liệu nét có giấy phép đã xác minh (hoặc phương án thay + nhãn "chưa đo viết tay"); chấm nét có test.
- [ ] Nội dung mới qua validator, nhãn đúng, nguồn/license đủ, không có tuyên bố chưa có căn cứ.
- [ ] FSRS golden, idempotency, import/export round-trip, phiếu PDF đúng ô/chữ.
- [ ] `g1:verify` 15/15 PASS **cả thường và AI-off**; axe sạch; ảnh chuẩn đủ route mới; hiệu năng trong ngân sách.
- [ ] RLS mọi bảng mới có test A/B; không rò dữ liệu.
- [ ] Tài liệu cập nhật; `git status` sạch; đã push `feat/p2` và `dev`.

**Phát hành staging (làm ở cuối):**
1. Áp migration mới lên Supabase `jiayou-chinese` (ref `dpbvozxvlkukgmaaeqhw`): `supabase db push --remote --dry-run` rồi `--yes`; **trước đó đối chiếu dòng `Target: project jiayou-chinese (dpbvozxvlkukgmaaeqhw)`**. Mật khẩu DB ở `.env.staging.local`.
2. Deploy: `npx --no-install vercel deploy --prod --yes` (đặt `MSYS_NO_PATHCONV=1`); địa chỉ thật `https://jiayou-chinese-kappa.vercel.app`; không dùng `jiayou-chinese.vercel.app` (của người khác). Xem `docs/staging.md`.
3. Thử 6+ trang thật bằng `curl` (200) và một luồng khách.
4. Đừng đổi cấu hình Auth/SMTP/Deployment Protection nếu chưa được yêu cầu.

**Báo cáo cuối (≤ 40 dòng):** đã làm theo từng khối; bằng chứng (lệnh + kết quả N/N, đường dẫn log/ảnh); độ phủ học liệu thật (số mục từ, số bài đọc, số điểm ngữ pháp, số chữ có nét, số ảnh, % có audio); task bị chặn + lý do + điều kiện mở; rủi ro; việc chủ dự án cần làm tay (nếu có); lệnh chạy thử. Nói thật phần chưa kiểm (thiết bị thật, người thật, CI từ xa).

**Việc chỉ chủ dự án làm được (không chờ, ghi vào `docs/owner-actions.md`):** duyệt nội dung theo `docs/content-review-packet.md`; thử iPhone/Android; chọn giấy phép nội dung (D8); SMTP thật cho magic link.
