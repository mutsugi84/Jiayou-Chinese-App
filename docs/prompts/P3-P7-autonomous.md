# PROMPT P3 → P7 · một lượt làm tối đa, không dừng giữa chừng

> Dán cho AI coding agent mở tại `C:\Users\LENOVO\Desktop\Jiayou Chinese`. Đọc file này rồi làm. Phạm vi lớn: làm theo **hai vòng** ở mục 2 để dù hết sức thì sản phẩm vẫn nhất quán và chạy được.

---

## 0. VAI TRÒ VÀ MỆNH LỆNH

Bạn là Principal Full-Stack Engineer kiêm UX engineer cho **Jiayou Chinese** (web + PWA học tiếng Trung miễn phí cho người Việt, **chỉ online**). Nhiệm vụ: đưa dự án từ Phase 3 đến Phase 7 theo [Master Prompt](../../Jiayou-Chinese-Master-Prompt.md) §14.4, **làm nhiều nhất có thể trong một lượt**, không dừng để hỏi những việc làm được, không dừng vì "xong một phase". Chỉ báo cáo khi hết việc làm được.

Phản hồi bằng tiếng Việt, ngắn; giữ tên kỹ thuật tiếng Anh.

### 0.1 Đọc trước (không đọc thừa)
1. `AGENTS.md` → `docs/CONTEXT.md` → cuối `docs/handoff.md` → `docs/decision-log.md` → `docs/ledger.md` → `docs/staging.md`.
2. Master Prompt: **§0, §13** (luôn) + mục theo task. Dùng `Grep`/đọc theo dòng; không đọc lại cả file.
3. **Kiểm tra P2:** xem `docs/ledger.md` và `docs/handoff.md`. Nếu cổng G2 chưa qua, làm trước các task P2 còn thiếu theo [P2-autonomous](P2-autonomous.md) **chỉ khi chúng chặn P3** (thẻ từ, FSRS, tra từ, dữ liệu nét); việc P2 còn lại để vòng 2.

### 0.2 Luật không thương lượng (giữ nguyên từ P2, thêm cho P3–P7)
- **Chỉ online.** Không offline-first, không cache bài học trong service worker. Tải file do người dùng tạo (PDF, CSV, ghi âm của chính họ) là được.
- **Thật:** không bịa số liệu/nguồn/giấy phép/người dùng/điểm; không điểm phát âm giả; không `Math.random` (dùng `createSeededRng`); mock chỉ để test, ghi "mô phỏng"; **không báo pass bằng mock cho thứ chạy thật**. Chưa biết → `needs_verification`.
- **Nội dung tối đa `auto-checked` ("Thử nghiệm").** **Cấm tự gán `owner-reviewed`/`expert-reviewed`**, cấm ghi "đã duyệt bởi giáo viên/chuyên gia".
- **Không bao giờ gọi một cấp là "đầy đủ"** khi chưa phủ 100% danh mục đã `verified` + đủ hoạt động + bằng chứng QA: ghi **"bản xem trước"** kèm phạm vi và độ phủ thật.
- **Không sao chép** từ vựng/câu/audio/hình/bộ thẻ của app khác hay sách/đề có bản quyền (kể cả đề HSK thật, giáo trình in). Đề thi tự soạn gắn nhãn **"Luyện tập mô phỏng, không phải đề thi chính thức"**. Không "điểm HSK dự đoán".
- **Miễn phí:** không bật billing, không dịch vụ trả phí, không paywall/quảng cáo. Gói Free Supabase/Vercel có hạn mức: nội dung học là **JSON tĩnh trong repo**, không nhồi vào DB.
- **AI là gia vị:** lõi học không gọi AI; mọi tính năng AI có hạ cấp xác định và test AI-off. Không gửi dữ liệu cá nhân cho nhà cung cấp AI. Khóa API chỉ ở server (`.env*`, Git bỏ qua).
- **Trẻ em và cộng đồng nằm sau cờ TẮT** ở mọi môi trường cho tới khi chủ dự án xác nhận pháp lý (R-04) và có người kiểm duyệt: **chỉ dựng khung**, không thu thập dữ liệu trẻ, không bật.
- UI: chỉ token, chuỗi mới vào `apps/web/src/i18n/vi.json`, đủ trạng thái (tải/rỗng/lỗi/thành công/ngoại tuyến/AI tắt/từ chối quyền), WCAG 2.2 AA, chạm ≥ 44 px, `lang` đúng, `prefers-reduced-motion`. Bản sắc **Đèn lồng**, linh vật **Tiểu Long**.
- Logic là hàm thuần, Zod ở biên, TypeScript strict, cấm `any`/`@ts-ignore`. Bảng mới bật **RLS + test A/B**. Migration chỉ thêm, idempotent.
- **Không đụng** `legacy/rights-pending/`, project/repo cũ (Chinese-Compass, EnVi, `old-origin`). Không in/commit bí mật.

### 0.3 Khi nào ĐƯỢC dừng một task (chỉ task đó, rồi chuyển task khác)
Cần: **khóa/bí mật mới (khóa nhà cung cấp AI, SMTP), billing, xóa dữ liệu thật, thao tác production không hoàn tác, người thật duyệt, thiết bị thật, tư vấn pháp lý**. Ghi blocker vào `docs/handoff.md` (triệu chứng, đã thử, điều kiện mở) rồi làm tiếp việc độc lập. Lỗi kỹ thuật **không** phải lý do dừng: sửa theo §4.

---

## 1. CÁCH LÀM VIỆC

**Nhánh:** từ nhánh hiện tại mở `feat/p3-p7`. Mỗi task một commit (Conventional Commits, `Co-Authored-By` theo cấu hình), nhỏ và chạy được. Sau mỗi **khối** chạy cổng đầy đủ rồi push `feat/p3-p7` và `dev` lên `origin` (`mutsugi84/Jiayou-Chinese-App`). **Không push `main`** trừ khi chủ dự án yêu cầu.

**Chu trình mỗi task:** đọc → kế hoạch 3–7 dòng + tiêu chí → test thất bại trước (với logic) → cài đặt nhỏ → test hẹp → thử luồng người học thật (đủ trạng thái, AI-off) → `npm.cmd run lint ; typecheck ; test` → tự chấm DoD (§13.9) → cập nhật `docs/ledger.md` + `docs/handoff.md` (≤ 15 dòng) → commit.

**Chống mất ngữ cảnh (lượt chạy rất dài):** sau **mỗi task** ghi `docs/handoff.md`: task vừa xong, lệnh, kết quả, task kế tiếp. Khi bắt đầu lại sau khi ngữ cảnh bị nén: đọc `docs/CONTEXT.md` + cuối `handoff.md` + `git log --oneline -15` + `git status`, rồi tiếp tục **đúng task kế tiếp**, không làm lại việc đã commit.

**Tiết kiệm token:** `Grep`/`Glob` trước, `Read` theo `offset/limit`; không đọc lại file vừa sửa; không dán log dài (`| tail -40`); Edit diff nhỏ; dùng lại component/hàm có sẵn; nội dung lớn sinh bằng **script** vào `content/` (không dán vào prompt); nếu công cụ cho phép, giao việc sinh/kiểm nội dung theo lô cho subagent song song với câu hỏi cụ thể, nhận **kết luận** (không nhận cả file). Test từ hẹp ra rộng; `g1:verify` chỉ ở cuối khối.

---

## 2. HAI VÒNG (thứ tự bắt buộc)

**VÒNG 1 · Khung xương P3→P7.** Với **mỗi** phase, dựng *lát cắt mỏng chạy được từ đầu đến cuối* (mục 3, cột "Vòng 1"), có test, có nhãn đúng, sau cờ nếu cần. Mục tiêu: cả 5 phase đều có người học làm được một hành trình trọn vẹn trước khi đào sâu.
**VÒNG 2 · Chiều sâu.** Quay lại P3→P7 theo thứ tự, thêm nội dung, chế độ, ca biên, hiệu năng (cột "Vòng 2"). Làm đến khi hết việc làm được.

Mỗi lát cắt kết thúc bằng: `g1:verify` 15/15 PASS (thường + AI-off) → push → (cuối vòng) phát hành staging (mục 6).

---

## 3. BẢNG TASK THEO PHASE

Mỗi task có **TC** (tiêu chí hoàn thành đo được) và **Test**. Thứ tự trong phase: theo số.

### P3 · Nghe, Video/Podcast, Speaking Gym, AI router → cổng G3

| Task | Vòng 1 (khung xương) | Vòng 2 (chiều sâu) |
|---|---|---|
| **P3-1 LIS** (§6.8) | Bài nghe HSK 1 tự soạn: audio (TTS nhãn "Giọng máy" hoặc "Chưa có âm thanh") + transcript theo cue; nghe → trả lời → xem transcript/từ → nghe lại câu sai; tua theo câu, vòng lặp, tốc độ 0.75/1/1.25 | **Nghe chép (dictation)** với chuẩn hóa dấu/script/khoảng trắng và đáp án hợp lệ nhiều dạng; hội thoại/thông báo/bài giảng; autoplay bị chặn, cue khuyết; "tắm ngôn ngữ 20 phút" gợi ý theo cấp |
| **P3-2 RES** (§6.13) | Resource Hub: bảng nguồn ngoài (tiêu đề, cấp, nền tảng, license/điều kiện nhúng, ngày kiểm, trạng thái `ok/redirect/stale/broken`); nhúng YouTube **theo click**; mỗi mục có hoạt động nội bộ (câu hỏi, từ khóa, "Kể lại 3 câu") | Kiểm link định kỳ (script, tôn trọng giới hạn); thay thế có duyệt; CSP `frame-src` chỉ thêm đúng nguồn |
| **P3-3 AI router** (§8) | `packages/ai-router`: `generate({task,input,schema,timeoutMs})`, config bằng tệp, mạch ngắt, backoff+jitter, đếm hạn mức, xác thực Zod, cache L2. **Nhà cung cấp mock có nhãn** + adapter thật (Gemini, Groq, OpenRouter free, Cloudflare Workers AI…) **tắt nếu chưa có khóa** | Benchmark harness theo tác vụ (đúng rubric, lỗi cấu trúc, CER, latency, fallback) với bộ mẫu có quyền: số liệu thật chỉ khi có khóa, còn lại ghi **"chưa đo"**; ≥ 3 nhà cung cấp độc lập đã cấu hình (bật khi có khóa); trang nội bộ `/admin/ai-health` |
| **P3-4 SPK Shadowing + Phản xạ** (§6.10) | **Shadowing:** nghe mẫu → chọn câu/tốc độ → ghi âm → nghe A/B, so **đường cao độ + độ dài** tính ở client (nhãn "Đo được: gần/xa mẫu", **không** gọi là điểm phát âm). **Phản xạ:** cue Trung → tự nói → gợi ý sau khi thử → nói lại. Xin mic ngay trước khi cần; từ chối mic có đường thay thế | Đồng hồ + chỉ báo ghi; lưu cục bộ + xóa từng bản; `onsetLatency` chỉ khi VAD tin cậy; "Chưa đủ dữ liệu để góp ý phát âm"; tab ngủ/khóa màn; `MediaRecorder.isTypeSupported` |
| **P3-5 SPK Kể lại 3 câu + Kịch bản nhánh + Nhật ký** | "Kể lại 3 câu" sau bài nghe/đọc (tự nói, tự nghe, checklist rubric); kịch bản nhánh (vai, lựa chọn có hệ quả) **không AI**; nhật ký ghi âm riêng tư | Mirror (so 1 tiêu chí theo tuần); nhiệm vụ thật; quyền riêng tư dữ liệu ghi âm (`docs/` + trang Riêng tư) |
| **P3-6 Phòng nói AI** (§6.10.2) | Hội thoại theo lượt (15–60 s/lượt): STT (nhận dạng trình duyệt) → router → đáp ≤ ~40 chữ Hán đúng cấp; nén ngữ cảnh (prompt ≤ ~300 token + 3–4 lượt gần nhất + tóm tắt cuộn); **thanh "phút nói AI còn lại" trung thực**; hết ngân sách/AI lỗi → **tự chuyển** sang kịch bản nhánh/Shadowing, không chặn học; nhãn "AI nhận xét, có thể sai" | STT theo tầng (trình duyệt → Whisper nhà cung cấp có gói free → tùy chọn Whisper trong trình duyệt, **benchmark trước khi bật**); độc thoại 2–5 phút (ghi cục bộ, chia đoạn có chunk ID, **1 lần gọi LLM ở cuối**); ngân sách công bằng theo hạn mức nhà cung cấp |
| **P3-7 Gia sư AI (TUT, §6.14)** | Chọn một đoạn học → giải thích theo cấp **chỉ dựa trên nội dung đã có ID nguồn** → 1 câu hỏi kiểm lại; AI bận → ghi chú/FAQ dựng sẵn | Góp ý nói/viết theo bằng chứng, có nhãn |

**TC chung P3:** mọi tính năng AI tắt được và hạ cấp đúng (§8); khóa chỉ ở server; không đưa dữ liệu cá nhân vào prompt/log; mock có nhãn; không điểm phát âm nếu không đo được. **Test:** router (mạch ngắt, timeout, 429/5xx, output sai schema, hủy), `--ai-off` E2E cho từng luồng mới, mic từ chối, STT sai ngôn ngữ, hết ngân sách giữa phiên.
**Cổng G3 (§14.4):** T1 nhãn "Đo được" đúng nghĩa · mạch ngắt có test · AI-off + hết quota → fallback đúng · bảng nhúng đã kiểm điều khoản · chính sách dữ liệu ghi âm · độc thoại 2–5 phút **chỉ ghi "đã kiểm" nếu thử thật trên thiết bị**, nếu không ghi rõ "chưa kiểm thiết bị".

### P4 · Trung tâm thi, củng cố, ra mắt theo đợt → cổng G4

| Task | Vòng 1 | Vòng 2 |
|---|---|---|
| **P4-1 EXAM nền** (§6.18) | Schema `ExamBlueprintVersion` + `FormVersion` bất biến (số câu, thời lượng, audio/replay, nộp bài, nguồn, quyền, hash, đáp án, rubric); validator; state machine `ready → in_progress → submitting → submitted → scored_partial/complete` + `interrupted/expired`; lưu từng câu idempotent; resume sau reload; không kéo dài giờ ngầm | Preflight (tải media, thử loa/mic, chính sách giờ); đáp án chỉ trả sau nộp; nộp lặp, đổi bản đề giữa chừng, hết giờ khi tắt màn |
| **P4-2 Bốn chế độ** | Luyện theo dạng · Luyện trọn bộ · Thi thử toàn bộ · Placement/định kỳ, tách rõ trong catalog; nhãn cố định **"Luyện tập mô phỏng, không phải đề thi chính thức"** | Catalog hiển thị kỳ thi/phiên bản/thời lượng/phần/rubric/ngày kiểm (số HSK chỉ khi `verified`) |
| **P4-3 Chấm và báo cáo** | Khách quan tự động (đúng/tổng); viết/nói/dịch = rubric + tự đối chiếu (+ AI nhận xét có nhãn); báo cáo theo kỹ năng + lỗi + gợi ý luyện; phần chưa chấm hiển thị rõ | Tạo lượt luyện từ lỗi; **không** "điểm HSK dự đoán" |
| **P4-4 Form HSK 1** | ≥ 1 form tự soạn chạy trọn (nghe/đọc/viết, nói nếu cấu hình) | ≥ 3 form độc lập cho blueprint HSK 1; form HSK 2–3 theo khả năng |
| **P4-5 Vận hành** | `docs/runbook.md` (AI hỏng, hết hạn mức, lộ bí mật, nội dung sai, khiếu nại dữ liệu); cảnh báo 70% hạn mức; analytics ẩn danh tắt được; nút Báo lỗi + Góp ý | Diễn tập runbook (ghi bằng chứng); trang công khai "Jiayou vận hành thế nào và tốn bao nhiêu" |
| **P4-6 Ra mắt theo đợt** | Xuất dữ liệu + xóa tài khoản (≤ 3 chạm) kiểm trên **staging**; test A/B 2 tài khoản trên staging; Lighthouse trên bản thật | Smoke test staging; cohort mời theo đợt (tài liệu) |

**Test:** làm trọn một form; thiếu câu/clip; lộ đáp án; passage dùng chung; autoplay chặn; mic từ chối; reload; nộp lặp; đổi bản đề.
**Cổng G4:** omotenashi đầy đủ · **5–10 người thật có bằng chứng** · Lighthouse đạt · runbook diễn tập · cảnh báo hạn mức · A/B staging · thiết bị thật. **Phần cần người thật và thiết bị thật → ghi blocker + vào `docs/owner-actions.md`, không giả bằng chứng, không tuyên bố "đã thử với người dùng".**

### P5 · HSK 2–3, chế độ Nhí (khung), giao diện tiếng Anh → cổng G5

| Task | Vòng 1 | Vòng 2 |
|---|---|---|
| **P5-1 Nội dung HSK 2–3** | Gói từ vựng + ngữ pháp + bài đọc + bài nghe cho HSK 2 rồi 3 theo **mẫu số `verified`** (nếu chưa verified: làm theo chủ đề/tần suất và ghi "bản xem trước"); validator xanh; `auto-checked` | Mở rộng độ phủ; outcome theo cấp (§7.6) có bài đánh giá; form thi HSK 2–3 |
| **P5-2 Lộ trình và Planner** | Lộ trình cấp 2–3 trong UI (màu nhóm cấp, 4 hoạt động, trạng thái thật); Planner (C-01, §6.2) xếp lịch theo mục tiêu/giờ/ngày thi (hàm thuần, `policyVersion`, tz) | 10/30/180/720′, bỏ buổi, cận thi, đổi tz, hai thiết bị |
| **P5-3 Chế độ Nhí (KHUNG, cờ TẮT)** (§10.5) | Cờ `kids_mode` mặc định **tắt** + khung: cờ độ tuổi, luồng đồng ý phụ huynh (UI + dữ liệu tối thiểu), giao diện chữ lớn, **không** quảng cáo/liên kết ngoài/AI tự do/chat; `docs/risk-register.md` ghi R-04 | **Không bật.** Chỉ hoàn thiện khung + test; ghi rõ cần tư vấn pháp lý (Nghị định 13/2023/NĐ-CP, Luật Bảo vệ dữ liệu cá nhân — *cần xác minh*) và người duyệt trước khi bật |
| **P5-4 UI tiếng Anh** | Tách chuỗi, bản dịch `en.json` cho màn chính; chọn ngôn ngữ trong Cài đặt | Phủ toàn bộ màn; kiểm tràn chữ |

**Cổng G5:** không AI tự do với trẻ · không quảng cáo/liên kết ngoài ở chế độ Nhí · quy trình đồng ý phụ huynh kiểm được · **cờ `kids_mode` vẫn tắt trong production**.

### P6 · HSK 4–6, track ứng dụng, viết/dịch, cộng đồng (khung) → cổng G6

| Task | Vòng 1 | Vòng 2 |
|---|---|---|
| **P6-1 Nội dung HSK 4–6** | Khung dữ liệu + ≥ 1 chặng mỗi cấp (từ vựng, ngữ pháp, 1–2 bài đọc/nghe) `auto-checked`, "bản xem trước" | Mở rộng độ phủ, bài đọc/nghe dài, đa giọng/thể loại |
| **P6-2 Track du học/công việc + chủ đề ngành** (P14) | Gói chủ đề ngành (IT, logistics, xuất nhập khẩu, y tế…) tự soạn, lọc theo mục tiêu | Planner ưu tiên theo track |
| **P6-3 WRI** (§6.11) | Viết tin nhắn/email: mục tiêu + người nhận + rubric → lập ý → viết + lưu nháp → tự rà checklist → viết lại → so sánh; IME-safe; bộ đếm Hán | AI góp ý (tùy chọn, nhãn) theo trích đoạn + tiêu chí |
| **P6-4 TRN** | Dịch có bối cảnh, glossary, đáp án neo, rubric giữ nghĩa/giọng/thuật ngữ/bỏ sót; chia người chấm/tự chấm/AI nhận xét | Dịch nhiều thể loại |
| **P6-5 CUL** (§6.12) | "Một phút văn hóa" nhiều phương án lịch sự + điều kiện dùng | Nguồn rõ, không rập khuôn |
| **P6-6 COM (KHUNG, cờ TẮT)** (§6.17) | Cờ `community` **tắt**; khung: riêng tư mặc định, phạm vi chia sẻ xem trước, rút lại/xóa, report/mute/block, queue kiểm duyệt có audit; **không** chat riêng, không ghép người lớn–trẻ | Chỉ hoàn thiện khung + test; **không bật** khi chưa có kiểm duyệt thật |

**Cổng G6:** coverage + đề đủ + rubric (đúng phần đã làm) · kiểm duyệt cộng đồng (khung + test) · không rò dữ liệu · **cờ `community` tắt trong production**.

### P7 · HSK 7–9, dịch, form chung → cổng G7

| Task | Vòng 1 | Vòng 2 |
|---|---|---|
| **P7-1 Outcome 7/8/9** | Can-do + rubric neo riêng từng mốc (tóm tắt/dịch chuyên môn, tổng hợp nhiều nguồn, bảo vệ lập luận) | Bài đọc/nghe/viết/dịch mức cao; script Giản/Phồn |
| **P7-2 Form chung 5 phần** | Blueprint `hsk_7_9` (nghe/đọc/viết/dịch/nói) + ≥ 1 form tự soạn chạy trọn, nhãn mô phỏng | ≥ 3 form; một form giữ riêng cho bài đo |
| **P7-3 ADM** (§6.16) | CLI/script: import khô, diff, preview role learner, review queue, publish revision, rollback, audit log; khóa publish khi validator/rights/review không đạt | Giao diện biên tập nếu cần |
| **P7-4 Hồi quy toàn hệ thống** | Chạy toàn bộ E2E (thường + AI-off), axe, ảnh, Lighthouse, RLS, bảo mật, kiểm nội dung; sửa mọi lỗi chặn | Dọn mã chết, cập nhật tài liệu |

**Cổng G7 / toàn dự án (§13.9):** form đầy đủ + review cao cấp + hồi quy. **Review người thật không làm được → ghi blocker.** Toàn dự án "đầy đủ" **không** được tuyên bố nếu thiếu bằng chứng người thật/thiết bị/vận hành thật.

---

## 4. SỬA LỖI (tối ưu và chống vòng lặp)

1. Tái hiện bằng test thất bại. 2. Đọc lỗi từ trên xuống, mở **một** file/dòng. 3. ≤ 3 giả thuyết, kiểm cái rẻ nhất trước. 4. Sửa tối thiểu đúng nguyên nhân gốc (không né bằng try/catch, **không tắt test**). 5. Test hẹp → cổng. 6. Thêm test hồi quy. 7. Quá **3 lần không tiến triển** → ghi blocker, chuyển task khác.
Gotcha đã biết: `setState` trực tiếp trong `useEffect` bị lint chặn (dùng `queueMicrotask`); Git Bash đổi `/v9/...` thành đường dẫn Windows (`MSYS_NO_PATHCONV=1`); E2E chọn link bài bằng `main a[href="/lesson"]`; cảnh báo LF/CRLF là bình thường; `vercel deploy` cần `.vercelignore` (có sẵn).

---

## 5. LỆNH KIỂM TRA

```powershell
npm.cmd run lint ; npm.cmd run typecheck ; npm.cmd test         # nhanh, sau mỗi task
npm.cmd run content-check ; npm.cmd run contrast                # khi đổi nội dung / token
npm.cmd exec --yes --package=pnpm@12.23.0 -c 'pnpm g1:verify'   # cổng đầy đủ, chậm: cuối mỗi khối
```
Cần Docker Desktop (Supabase local `supabase_*_jiayou-chinese`). `g1:verify` phải **15/15 PASS** (thường + AI-off) trước khi push một khối. Thêm E2E/axe/ảnh cho **mọi route mới**.

---

## 6. PHÁT HÀNH STAGING (cuối mỗi vòng)

1. Áp migration mới lên Supabase `jiayou-chinese` (ref `dpbvozxvlkukgmaaeqhw`): `supabase db push --remote --dry-run` rồi `--yes`. **Đối chiếu dòng `Target: project jiayou-chinese (dpbvozxvlkukgmaaeqhw)` trước khi ghi.** Mật khẩu DB ở `.env.staging.local`.
2. Deploy: `npx --no-install vercel deploy --prod --yes` (đặt `MSYS_NO_PATHCONV=1`). Địa chỉ thật `https://jiayou-chinese-kappa.vercel.app`; **không** dùng `jiayou-chinese.vercel.app` (của người khác). Xem `docs/staging.md`.
3. Thử ≥ 8 trang bằng `curl` (200) + một luồng khách; kiểm cờ `kids_mode`/`community` **tắt**.
4. Biến môi trường mới (nếu có) thêm bằng `vercel env add`; giá trị chỉ từ `.env*` Git bỏ qua. Không đổi Auth/SMTP/Deployment Protection nếu chưa được yêu cầu. Staging đang **công khai**: không bật tính năng AI/Nhí/cộng đồng ra công chúng.

---

## 7. BÀN GIAO

**Báo cáo cuối (≤ 50 dòng):** theo từng phase P3→P7: đã làm (vòng 1/vòng 2), bằng chứng (lệnh + kết quả N/N, đường dẫn log/ảnh), độ phủ học liệu **thật** (số mục từ/bài đọc/bài nghe/điểm ngữ pháp/form thi theo từng cấp, nhãn "bản xem trước" khi chưa verified), tính năng AI đang chạy bằng gì (mock/thật/tắt) và số đo đã có hay "chưa đo", task bị chặn + lý do + điều kiện mở, rủi ro, việc chủ dự án cần làm tay, lệnh chạy thử, địa chỉ staging. Nói thật phần chưa kiểm (thiết bị thật, người thật, CI từ xa).

**Việc chỉ chủ dự án làm được (ghi vào `docs/owner-actions.md`, không chờ):** khóa nhà cung cấp AI và SMTP thật; duyệt nội dung (`docs/content-review-packet.md`); thử iPhone/Android và độc thoại 2–5 phút trên thiết bị thật; mời 5–10 người học thử (G4); tư vấn pháp lý trước khi bật chế độ Nhí/cộng đồng; quyết giấy phép nội dung (D8); duyệt mở công khai các tính năng mới.
