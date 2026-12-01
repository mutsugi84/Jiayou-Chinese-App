# Handoff

## AI2 · P1-003–P1-006

- Worktree AI2: `.jiayou-preview/ai2-p1-006-review-queue`, baseline `fb3741e`; checkout AI1 được giữ nguyên.
- **P1-003 BLOCKED:** baseline không có content-pack schema/validator P1-001. Audio mini-game cũng cần asset có nguồn/quyền, trong khi Phần 1 loại trừ tính năng nghe. Không tạo audio giả, không sao chép file chưa commit của AI1.
- **P1-004 BLOCKED:** baseline không có dữ liệu từ vựng HSK đã xác minh hay validator nội dung P1. Không tự gắn nhãn HSK cho từ vựng.
- **P1-005 BLOCKED:** chưa có pack bài học trên baseline để gắn ghi chú văn hóa; cần nguồn và kiểm tra quyền trước khi viết nội dung.
- **P1-006:** tạo [review-queue.md](./review-queue.md). Hàng đợi được lập; trạng thái duyệt thực tế `BLOCKED-waiting-owner`. Chưa có học liệu nào được đánh dấu `owner-reviewed`.
- Không sửa UI, Auth, migration, RLS hay file AI1.

## AI2 · P1-007

- **DONE trong phạm vi Phase 1:** thêm lesson engine thuần tại `packages/core/src/lesson-engine.ts` và export subpath `@jiayou/core/lesson-engine`.
- Luồng có intro, nhận biết, gợi nhớ, dùng, củng cố và tóm tắt; bỏ bước nghe theo giới hạn Phase 1. Bài có 8–16 tương tác; câu sai được đưa về cuối tối đa hai lần.
- Test: `node --experimental-strip-types --test --experimental-test-coverage tests/lesson-engine.test.mjs` — 6/6 pass, coverage engine 100% dòng / 96.36% nhánh. Log: [p1-007-lesson-engine-tests.log](./evidence/p1-007-lesson-engine-tests.log).
- TypeScript strict và ESLint cho file engine pass; ESLint báo cảnh báo cấu hình React không có package React trong worktree, không phải lỗi file engine.
- Không chạm UI, Auth, migration, RLS hoặc các thay đổi chưa commit của AI1.

## AI2 · P1-008

- **DONE:** bọc `ts-fsrs` bằng `createReviewCard` và `reviewCard` thuần tại `packages/core/src/srs.ts`; kết quả có kiểu, từ chối ngày/thẻ/đánh giá sai và không sửa thẻ đầu vào.
- Đã thêm ADR trước khi cài dependency: [ADR-001-ts-fsrs.md](./adr/ADR-001-ts-fsrs.md). Chọn `ts-fsrs@5.2.0` vì bản này hỗ trợ Node >=18; bản 6.0.1 yêu cầu Node >=24, không phù hợp Node 22.15.0 của dự án.
- FSRS tắt fuzz để lịch có thể tái lập với cùng thẻ, đánh giá và thời điểm. Không tự triển khai công thức SRS.
- Test: 4/4 pass, engine 100% dòng / 100% nhánh. Log: [p1-008-srs-tests.log](./evidence/p1-008-srs-tests.log). Full suite: [p1-008-workspace-tests.log](./evidence/p1-008-workspace-tests.log), 18/18 pass.
- Kiểm tra workspace trên worktree: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` đều pass (18/18 test).
- Không sửa Auth, migration hoặc RLS.

## AI2 · P1-009

- **DONE:** thêm `createSeededRng` ở `packages/core/src/seeded-rng.ts`, seed uint32 hợp lệ và hai đầu ra xác định (`nextUint32`, `next` trong [0, 1)).
- Cùng seed tạo cùng chuỗi; seed không hợp lệ trả lỗi tường minh. Đây là PRNG không dùng cho bảo mật.
- Đã rà `apps/`, `packages/`, `tests/`: không có lệnh gọi `Math.random` để thay thế.
- Test mục tiêu: 3/3 pass, coverage nguồn 100% dòng / 100% nhánh. Log: [p1-009-seeded-rng-tests.log](./evidence/p1-009-seeded-rng-tests.log).
- Kiểm tra workspace: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` đều pass; full suite 21/21. Log test: [p1-009-workspace-tests.log](./evidence/p1-009-workspace-tests.log).
- Không chạm UI, Auth, migration hay RLS.

## AI2 · P1-010

- **DONE:** thêm `selectContinueActivity` thuần tại `packages/core/src/continue-selector.ts` và export `@jiayou/core/continue-selector`.
- Quy tắc xác định: tiếp tục bài đang học gần nhất; nếu không có thì ôn thẻ đến hạn sớm nhất; sau đó bắt đầu bài khả dụng theo thứ tự. Nguồn không được suy đoán: nhãn `sourceLabel` bắt buộc từ bản ghi nguồn và được giữ nguyên trong kết quả; đầu vào lỗi hoặc ID trùng trả lỗi có kiểu.
- Test mục tiêu và coverage log: [p1-010-continue-selector-tests.log](./evidence/p1-010-continue-selector-tests.log).
- Kiểm tra workspace: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` đều pass; full suite 28/28. Log: [p1-010-workspace-tests.log](./evidence/p1-010-workspace-tests.log).
- Không chạm UI, Auth, migration hay RLS.

## AI2 · P1-011

- **DONE (màn chủ):** thay trang chủ bằng lời chào và hai liên kết một lần chạm tới bài học (`/lesson`) và ôn tập (`/review`). Nội dung giao diện lấy từ JSON tiếng Việt; dùng design tokens hiện có, không khai báo palette mới. Nhãn hiện trạng ghi rõ đây là bản thử local và học liệu chưa được duyệt.
- Các route đích sẽ được triển khai lần lượt ở P1-012 và P1-013; kiểm tra đủ trạng thái UI trên toàn bộ trang còn lại thuộc P1-019.
- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` (28/28) và `npm.cmd run build` pass. Bằng chứng: [p1-011-lint.log](./evidence/p1-011-lint.log), [p1-011-typecheck.log](./evidence/p1-011-typecheck.log), [p1-011-workspace-tests.log](./evidence/p1-011-workspace-tests.log), [p1-011-build.log](./evidence/p1-011-build.log).
- Không sửa Auth, migration hay RLS.

## AI2 · P1-012

- **BLOCKED (luồng bài học đầy đủ):** P1-003/004 đang bị chặn do baseline không có schema/validator và nội dung bài Phase 1 đã xác minh. Không dùng pack G2 có nghe/nói/viết làm dữ liệu Phase 1, không tạo câu hỏi giả.
- Đã thêm route `/lesson` với trạng thái rỗng rõ ràng để nút trang chủ không dẫn tới 404; chưa tích hợp Lesson Engine vào luồng UI hoặc lưu checkpoint vì chưa có lesson pack hợp lệ.
- Tiến độ tác vụ UI đầy đủ (Lesson Engine, nút đóng giữ điểm dừng) vẫn phụ thuộc nội dung đã xác minh; cần tiếp tục xử lý sau khi có dữ liệu.
- Lint, typecheck, test (28/28) và build pass. Bằng chứng: [p1-012-lint.log](./evidence/p1-012-lint.log), [p1-012-typecheck.log](./evidence/p1-012-typecheck.log), [p1-012-workspace-tests.log](./evidence/p1-012-workspace-tests.log), [p1-012-build.log](./evidence/p1-012-build.log).

## AI2 · P1-013

- **BLOCKED (SRS UI đầy đủ):** chưa có học liệu Phase 1 đã xác minh hoặc lịch ôn người học; không tạo thẻ giả, không gán lịch ôn giả.
- Đã thêm route `/review` với empty state và đường về trang chủ để CTA không dẫn tới 404. Nút chấm SRS một chạm chưa thể kiểm chứng nếu không có thẻ thật.
- Lint, typecheck, test (28/28) và build pass. Bằng chứng: [p1-013-lint.log](./evidence/p1-013-lint.log), [p1-013-typecheck.log](./evidence/p1-013-typecheck.log), [p1-013-workspace-tests.log](./evidence/p1-013-workspace-tests.log), [p1-013-build.log](./evidence/p1-013-build.log).

## AI2 · P1-014

- **BLOCKED (tra cứu đầy đủ):** P1-002 CC-CEDICT/Hán-Việt không có trong baseline đã duyệt; không sao chép từ worktree AI1 hoặc tự tạo kết quả tra cứu.
- Đã thêm route `/lookup` empty-state ghi rõ nguồn từ điển chưa được cung cấp. Chưa thể triển khai tap-to-lookup hoặc hiển thị attribution CC BY-SA khi dữ liệu/giấy phép tương ứng chưa có.
- Lint, typecheck, test (28/28) và build pass. Bằng chứng: [p1-014-lint.log](./evidence/p1-014-lint.log), [p1-014-typecheck.log](./evidence/p1-014-typecheck.log), [p1-014-workspace-tests.log](./evidence/p1-014-workspace-tests.log), [p1-014-build.log](./evidence/p1-014-build.log).

## AI2 · P1-015

- **BLOCKED:** baseline chỉ có migration `study_events`, không có bảng `reports` hoặc API báo cáo. Chưa có contract trường dữ liệu, retention, access policy hay thẻ Phase 1 đã xác minh để gắn nút.
- Không tự thiết kế schema/RLS hoặc ghi báo cáo vào endpoint khác. Bằng chứng kiểm kê: [p1-015-schema-inventory.log](./evidence/p1-015-schema-inventory.log).
- Cần chủ dự án/chủ schema chốt contract và có content card hợp lệ trước khi triển khai.

## AI2 · P1-016

- **DONE (trang tiến độ):** thêm `/progress` và liên kết điều hướng; trang hiển thị nhãn nguồn và thông báo chưa có dữ liệu Phase 1 đã xác minh, không đưa số liệu mẫu hoặc chưa kiểm chứng vào giao diện.
- Đưa nhãn điều hướng hiện có vào JSON tiếng Việt để tránh thêm chuỗi UI hard-code.
- Lint, typecheck, test (28/28) và build pass. Bằng chứng: [p1-016-lint.log](./evidence/p1-016-lint.log), [p1-016-typecheck.log](./evidence/p1-016-typecheck.log), [p1-016-workspace-tests.log](./evidence/p1-016-workspace-tests.log), [p1-016-build.log](./evidence/p1-016-build.log).

## AI2 · P1-017

- **DONE:** lời chào sáng/ngày/tối/quay lại được chọn bằng giờ máy người dùng; nội dung lấy từ JSON tiếng Việt. Trạng thái quay lại chỉ dùng sessionStorage cho phiên hiện tại, không lưu tiến độ học.
- Nếu trình duyệt chặn sessionStorage, giao diện hiển thị thông báo thay vì âm thầm coi là người dùng mới.
- Test logic: 3/3 pass, coverage 100% dòng/nhánh; workspace lint/typecheck/test (31/31) và build pass. Bằng chứng: [p1-017-greeting-tests.log](./evidence/p1-017-greeting-tests.log), [p1-017-lint.log](./evidence/p1-017-lint.log), [p1-017-typecheck.log](./evidence/p1-017-typecheck.log), [p1-017-workspace-tests.log](./evidence/p1-017-workspace-tests.log), [p1-017-build.log](./evidence/p1-017-build.log).

## AI2 · P1-018

- **DONE (các route Phase 1 đang hoạt động):** chuyển chuỗi UI của trang chủ, lesson/review/lookup/progress, tài khoản và UI catalog sang JSON tiếng Việt; metadata và manifest dùng cùng locale/copy. Các module học G2 cũ không được route Phase 1 sử dụng nên không sửa trong task này.
- Thêm điều khiển theme sáng/tối và cỡ chữ 100/125/150%, lưu tùy chọn UI cục bộ; lỗi đọc/ghi được hiển thị. Dark theme dùng màu chữ muted từ token foreground để duy trì tương phản.
- Browser production check: dark + 150% giữ qua reload, computed root font 24px; đặt lại light + 100% (16px). Log: [p1-018-browser-check.log](./evidence/p1-018-browser-check.log).
- Lint/typecheck, test (31/31), contrast test và build pass. Bằng chứng: [p1-018-lint.log](./evidence/p1-018-lint.log), [p1-018-typecheck.log](./evidence/p1-018-typecheck.log), [p1-018-workspace-tests.log](./evidence/p1-018-workspace-tests.log), [p1-018-build.log](./evidence/p1-018-build.log).

## AI2 · P1-019

- **PARTIAL; BLOCKED cho trạng thái success phụ thuộc dữ liệu:** thêm loading boundary, error boundary có nút thử lại, và offline notice toàn cục; trang chủ và các route empty hiện tại có thông báo không có nội dung đã duyệt. Lesson/review/lookup chưa có success state thật vì P1-003/004/012/013/014 còn thiếu nội dung đã xác minh.
- Ma trận trạng thái theo route: [p1-019-page-state-matrix.md](./evidence/p1-019-page-state-matrix.md). Browser check xác nhận notice xuất hiện ngoại tuyến và biến mất khi online: [p1-019-browser-check.md](./evidence/p1-019-browser-check.md). Đây không phải bằng chứng rằng dữ liệu học hoạt động offline hoặc P1-021/G1 đã qua.
- Lint, typecheck, test (31/31) và build pass. Bằng chứng: [p1-019-lint.log](./evidence/p1-019-lint.log), [p1-019-typecheck.log](./evidence/p1-019-typecheck.log), [p1-019-tests.log](./evidence/p1-019-tests.log), [p1-019-build.log](./evidence/p1-019-build.log).

## AI2 · P1-020

- **BLOCKED:** các route Phase 1 hiện không tạo `StudyEvent`; `/lesson` và `/review` là empty state. Màn `Study` có import khách thuộc luồng G2 và không được mount trong app Phase 1.
- Đã kiểm tra API `study_events` có upsert theo user/event ID và migration RLS, nhưng chỉ luồng G2 hiện có dữ liệu/producer. Không nối importer G2 vào app Phase 1, không tự đặt event contract/merge policy hoặc sửa Auth/IndexedDB/migration/RLS.
- Bằng chứng phạm vi và điều kiện unblock: [p1-020-blocker.md](./evidence/p1-020-blocker.md).

## AI2 · P1-021

- **DONE (app shell ngoại tuyến):** đăng ký service worker ở app shell production; cache `/`, `/today`, `/offline` và các asset Next.js được các trang này tham chiếu. Navigation online không được ghi cache; khi mất mạng route không có sẵn trả trang `/offline`, không cache bài học hay học liệu.
- Trang ngoại tuyến có nút thử lại và đường về trang chính. Copy trang không khẳng định trạng thái mạng hiện tại nếu người dùng mở trực tiếp URL `/offline`. Nếu không chuẩn bị được shell cache, app hiện lỗi kèm nút thử lại.
- Production browser check: route lesson không có trong cache; khi offline hiển thị fallback; retry offline vẫn giữ fallback; sau reconnect retry tải route lesson thật. Bằng chứng: [p1-021-browser-check.md](./evidence/p1-021-browser-check.md).
- Lint, typecheck, test (31/31) và build pass. Bằng chứng: [p1-021-lint.log](./evidence/p1-021-lint.log), [p1-021-typecheck.log](./evidence/p1-021-typecheck.log), [p1-021-tests.log](./evidence/p1-021-tests.log), [p1-021-build.log](./evidence/p1-021-build.log).

## AI2 · P1-022

- **BLOCKED (7 bảng):** baseline được duyệt chỉ có bảng `public.study_events`. Test tích hợp G2 có kiểm tra user B không đọc/sửa/thêm dòng của A trên bảng này; hiện không có 6 bảng còn lại để viết test.
- Không tạo schema hoặc RLS policy chưa được duyệt. Inventory và bằng chứng hiện có: [p1-022-rls-inventory.md](./evidence/p1-022-rls-inventory.md).

## AI2 · P1-023

- **BLOCKED:** baseline không có feature-flag registry hoặc danh sách tính năng/rollout được duyệt. Các route lesson/review/lookup của Phase 1 chỉ là empty state; G2 study UI không được mount. Không tạo cờ cấu hình chết hoặc ẩn route đang giải thích trạng thái thiếu nội dung.
- Audit và điều kiện unblock: [p1-023-flag-audit.md](./evidence/p1-023-flag-audit.md).

## AI2 · P1-024

- **BLOCKED:** thiếu Master Prompt v3.0/mục 12.4 nên không biết chính xác 8 hành trình; app Phase 1 hiện không có luồng bài/ôn/tra tương tác. Baseline chưa khai báo Playwright; E2E hiện có kiểm G2 bằng Edge DevTools.
- AI runtime không tồn tại trong route Phase 1 đang hoạt động, nên chưa có integration để giả lập tắt. Bằng chứng: [p1-024-e2e-blocker.md](./evidence/p1-024-e2e-blocker.md).

## AI2 · P1-025

- **PARTIAL:** axe-core 4.14.1 quét 8 route đang hoạt động ở theme sáng/tối; không có vi phạm impact serious/moderate. Script: [p1-025-a11y.mjs](../tests/p1-025-a11y.mjs), kết quả: [p1-025-axe.log](./evidence/p1-025-axe.log).
- Kiểm bàn phím qua skip link, focus vào main, thứ tự tab navigation, mở Preferences và focus select: pass. Reflow viewport 640/320px không tràn ngang; chưa xác minh trực tiếp browser zoom slider 200%/400% trong tích hợp browser. Bằng chứng: [p1-025-browser-check.md](./evidence/p1-025-browser-check.md).
- Lint, typecheck, test (31/31) và build pass. Bằng chứng: [p1-025-lint.log](./evidence/p1-025-lint.log), [p1-025-typecheck.log](./evidence/p1-025-typecheck.log), [p1-025-tests.log](./evidence/p1-025-tests.log), [p1-025-build.log](./evidence/p1-025-build.log).

## AI2 · P1-026

- **DONE:** chụp 42 ảnh cho 7 route đang hoạt động (`/`, `/lesson`, `/review`, `/lookup`, `/progress`, `/tai-khoan`, `/offline`), viewport 360/768/1280px và theme sáng/tối.
- Runner ẩn scrollbar của trình duyệt khi chụp để kích thước PNG khớp chính xác viewport; runner kiểm tra kích thước file ngay sau mỗi ảnh. Kiểm chứng độc lập đủ 42 file PNG, đúng chiều rộng yêu cầu. Bằng chứng ảnh: [p1-026/](./evidence/p1-026/); log: [p1-026-capture.log](./evidence/p1-026-capture.log); script: [p1-026-visual.mjs](../tests/p1-026-visual.mjs).
- Lint, typecheck, test và build pass; log: [p1-026-lint.log](./evidence/p1-026-lint.log), [p1-026-typecheck.log](./evidence/p1-026-typecheck.log), [p1-026-tests.log](./evidence/p1-026-tests.log), [p1-026-build.log](./evidence/p1-026-build.log).

## Blocked

- **P1-003/P1-004:** baseline được phê duyệt không có validator nội dung Phase 1 hoặc học liệu nguồn đã xác minh; không thể tạo bài/audioclip hay tự gắn nhãn HSK.
- **P1-012:** nội dung bài học phụ thuộc P1-003/P1-004; route empty-state đã thêm, nhưng engine/UI và lưu điểm dừng chưa thể kiểm chứng với dữ liệu thật.
- **P1-013:** chưa có thẻ từ học liệu đã xác minh hoặc lịch ôn của người học để nối vào SRS; route empty-state đã thêm, không tạo thẻ/lịch ôn giả.
- **P1-014:** dictionary CC-CEDICT/Hán-Việt không có trên baseline; tra cứu đầy đủ và attribution cần nguồn được xác minh.
- **P1-015:** thiếu reports schema/API contract và card học hợp lệ; chưa tạo migration hoặc route ghi dữ liệu.
- **P1-019:** đã có fallback loading/error/offline dùng chung, nhưng chưa thể xác nhận success state cho lesson/review/lookup khi thiếu dữ liệu đã xác minh.
- **P1-020:** chưa có Phase 1 event producer/contract; merge hiện có chỉ thuộc G2 và chưa tự động. Cần contract đã duyệt và quy tắc merge/ownership trước khi nối.
- **P1-022:** chỉ có một bảng trong baseline; cần owner cung cấp đủ bảy bảng cùng contract thao tác/role để kiểm thử đúng RLS.
- **P1-023:** cần danh sách tính năng chưa hoàn tất và rollout policy để gắn flag mặc định tắt ở đúng điểm hiển thị.
- **P1-024:** cần 8 journey chuẩn mục 12.4 và định nghĩa AI-off; sau đó đánh giá/ghi ADR cho Playwright theo project rule.
- **P1-025:** cần direct browser zoom 200%/400% verification; reflow viewport hiện tại chỉ là mô phỏng tương đương.

# Tiếp quản Phase 1 · 01/12/2026

- [Kiểm kê repo](repo-inventory.md) và log baseline mới có trong nhánh G1. Hai bản Master Prompt đã được đồng bộ từ gốc và sửa câu analytics §1.3.
- 49 tệp HSK chưa rõ quyền được lưu ở `legacy/rights-pending/` ngoài public của checkout chính. WAV G2 dời vào legacy trên nhánh G1. Kiểm checksum và [HTTP production local](evidence/final/public-boundary.log) xác nhận ranh giới.
- Nhánh G1 dùng token jade sáng/tối v3.0. Prototype vẫn giữ palette lịch sử. CI có bước đọc token thực qua `pnpm contrast`. Suite RLS bổ sung kiểm `study_events` và xác nhận cả tám bảng `public` bật RLS.

- Nhánh `feat/p1-g1`: xem [audit A–L](g1-audit.md) và [kế hoạch](g1-plan.md). Form hồ sơ có năm cách xưng hô và Bỏ qua. Lời chào Tớ – Cậu khớp văn bản mẫu §5.2. Bằng chứng riêng theo phạm vi trong audit.
- RLS đã qua trên schema `public` sau migration tương thích. Ca Edge trước đó có magic link và mốc hoàn thành nháp được xác minh trực tiếp trong PostgreSQL. [Báo cáo hiện trạng](evidence/p1-030-g1.md)

- Đọc Master Prompt v3.0 đã sao chép từ checkout chính. G1 còn mở, xem [báo cáo P1-030](evidence/p1-030-g1.md).
- P1-003–005/012: [lộ trình nháp](reviews/p1-curriculum-draft.md), phiếu duyệt bài chữ 人 và route chỉ dùng trong `next dev` tại `/dev/p1-lesson`. [Edge dev](evidence/p1-012-draft-browser.log) đã đi qua tám câu, làm lại một câu sai và thấy tóm tắt. Học liệu đầy đủ, âm thanh, lưu tiến độ và review thật vẫn chờ.
- P1-022: [test RLS bảy bảng](evidence/p1-022-rls-local.log) qua trong schema tạm trên container Jiayou, rollback toàn bộ fixture. Cần xác minh bản triển khai ở schema `public`.
- P1-027: [Lighthouse local](evidence/p1-027-lighthouse-isolated.log) qua 21 lượt trên 7 route. Phép đo tương tác tổng hợp đạt ≤16 ms. Lần chạy cổng 3100 trước đó gặp xung đột port nên chỉ dùng lần chạy cổng 3102 làm bằng chứng.
- P1-028: [friction log](friction-log.md) đã ghi hai thao tác điều hướng browser và các luồng chưa đo được. P1-029 có [nhật ký bảy ngày](dogfood-log.md) để chủ dự án điền khi có bản tích hợp.
