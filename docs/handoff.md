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
