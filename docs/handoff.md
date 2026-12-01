# Handoff

## AI2 · P1-003–P1-006

- Worktree AI2: `.jiayou-preview/ai2-p1-006-review-queue`, baseline `fb3741e`; checkout AI1 được giữ nguyên.
- **P1-003 BLOCKED:** baseline không có content-pack schema/validator P1-001. Audio mini-game cũng cần asset có nguồn/quyền, trong khi Phần 1 loại trừ tính năng nghe. Không tạo audio giả, không sao chép file chưa commit của AI1.
- **P1-004 BLOCKED:** baseline không có dữ liệu từ vựng HSK đã xác minh hay validator nội dung P1. Không tự gắn nhãn HSK cho từ vựng.
- **P1-005 BLOCKED:** chưa có pack bài học trên baseline để gắn ghi chú văn hóa; cần nguồn và kiểm tra quyền trước khi viết nội dung.
- **P1-006:** tạo [review-queue.md](./review-queue.md). Hàng đợi được lập; trạng thái duyệt thực tế `BLOCKED-waiting-owner`. Chưa có học liệu nào được đánh dấu `owner-reviewed`.
- Không sửa UI, Auth, migration, RLS hay file AI1.
