# Ledger

Trạng thái kỹ thuật: `todo` · `in_progress` · `implemented` · `verified_local` · `verified_staging` · `released` · `blocked`. Chi tiết cổng và phase: Master Prompt §14.4.

| Phase | Nội dung | Trạng thái | Bằng chứng | Còn thiếu |
|---|---|---|---|---|
| P0 | Nền, quy tắc, token, quyết định D1–D13 | verified_local | [decision-log](decision-log.md), [rules](rules/) | Registry HSK `verified` từ PDF (D-01) |
| P1 | Vòng học lõi: onboarding, lesson, FSRS, tra từ, báo lỗi, đồng bộ, RLS | verified_local | [G1-STATE](G1-STATE.md), [evidence/final](evidence/final/) | Chủ dùng 7 ngày + [dogfood-log](dogfood-log.md); staging; thiết bị thật; âm thanh; duyệt người thật |
| P1.5 | Đèn lồng, Tiểu Long, Hôm nay (ô tra, ôn nhanh, lưới cấp, trang nguồn) | verified_local | [evidence/final](evidence/final/) | Thử 5 giây ([five-second-test](design/five-second-test.md)) với người thật |
| P2 | Từ vựng sâu, chữ Hán (nét, phiếu PDF, gõ), đọc, ngữ pháp, phát âm | implemented | [bằng chứng P2 local](evidence/p2/README.md) | Gói từ chức năng chưa qua kiểm; phát hành nét, âm thanh và staging còn chờ |
| P3 | Nghe, video/podcast, Speaking Gym, router AI | implemented-preview | [P3 evidence](evidence/p3/README.md) | Provider/key, thiết bị thật và độc thoại 2–5 phút chưa verified |
| P4 | Trung tâm thi, ra mắt rộng theo đợt | implemented-preview | [P4 evidence](evidence/p4/README.md) | Người thật/thiết bị thật/staging/runbook thực vẫn chờ chủ dự án |
| P5 | HSK 2–3, chế độ Nhí, giao diện tiếng Anh | implemented-preview | [P5 evidence](evidence/p5/README.md) | Dữ liệu HSK2/3 là bản xem trước auto-checked; chế độ Nhí chờ R-04/owner; thiết bị/người thật chưa xác minh |
| P6 | HSK 4–6, du học/công việc, cộng đồng có điều phối | implemented-preview | [P6 evidence](evidence/p6/README.md) | Học liệu/track/rubric là bản xem trước; cộng đồng vẫn tắt; review người thật và moderation thật chưa có |
| P7 | HSK 7–9, dịch, form chung | implemented-preview | [P7 evidence](evidence/p7/README.md) | Review cao cấp, thiết bị thật, staging regression và official facts chưa verified |

Việc song song: **A-01 staging** đã tạo (Supabase + Vercel riêng của Jiayou, xem [staging](staging.md); còn SMTP thật, test A/B trên bản thật, mở công khai). Chưa đóng: F-02 ([competitors](research/competitors.md)), C-01 (planner), D-01 (registry HSK).
