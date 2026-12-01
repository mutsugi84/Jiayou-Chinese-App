# Hàng đợi chủ dự án duyệt học liệu P1

**Trạng thái:** `BLOCKED-waiting-owner`. Tài liệu này ghi nhận hàng đợi, không phải bằng chứng đã duyệt.

Worktree AI2 được tạo trên baseline `fb3741e`. Các bản nháp P1-001/P1-002 hiện chỉ có trong checkout AI1 đang có thay đổi chưa commit, không được sao chép vào worktree này. Vì vậy, các mục bên dưới chưa sẵn sàng để duyệt và không được đánh dấu `owner-reviewed`.

| Task | Hạng mục | Trạng thái | Điều kiện để đưa cho chủ dự án |
|---|---|---|---|
| P1-003 | 6–8 bài Pinyin và thanh điệu | Chưa sẵn sàng | Có pack theo schema, kết quả validator, nguồn/quyền và audio phù hợp phạm vi Phase 1 |
| P1-004 | Chặng đầu HSK 1 | Chưa sẵn sàng | Có pack theo schema, nguồn từ vựng đã xác minh, kết quả validator và bằng chứng quyền |
| P1-005 | Một phút văn hóa mỗi bài | Chưa sẵn sàng | Có bài học liên kết, nguồn trích dẫn kiểm chứng và bằng chứng quyền |

## Checklist duyệt thủ công

[Bản nháp 14 chủ đề và phiếu duyệt bài Pinyin 1](reviews/p1-curriculum-draft.md) đã sẵn sàng để góp ý về phạm vi và thứ tự. Chỉ đánh dấu duyệt từng gói khi đã có bản hoàn chỉnh kèm nguồn, quyền và âm thanh.

- Đọc to câu tiếng Trung và kiểm tra độ tự nhiên.
- Đối chiếu pinyin, dấu thanh, nghĩa tiếng Việt và Hán–Việt.
- Xác nhận câu hỏi chỉ có một đáp án đúng; phương án nhiễu hợp lý, không đánh đố.
- Kiểm tra nguồn và tình trạng quyền; xác nhận audio khớp nội dung nếu có và được phép sử dụng.
- Kiểm tra cách diễn đạt văn hóa, tránh khuôn mẫu và không có khẳng định không có nguồn.

## Biên bản sau khi duyệt

| Task/pack revision | Người duyệt | Ngày | Quyết định | Ghi chú |
|---|---|---|---|---|
| Chờ học liệu sẵn sàng | — | — | `pending` | Chủ dự án chưa thực hiện review |
