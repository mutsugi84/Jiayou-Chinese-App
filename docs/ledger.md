# Ledger SDLC

Các trạng thái local bên dưới nói về phạm vi test ghi ở cột bằng chứng. Nghiệm thu cổng mới xét riêng.

| ID | Phase / gate | Ưu tiên | Kỹ năng/cấp | File/route | Trạng thái | Test | Bằng chứng | Môi trường | Blocker |
|---|---|---|---|---|---|---|---|---|---|
| BR-01 | 1–3 / G0 | Must | 0–9 | PROJECT_MAP, Planning | in_progress | Chủ dự án duyệt phạm vi | [Planning](01-planning/vision-scope.md) | local | Giờ/tuần, reviewer, hosting |
| CON-01 | 2 / G0 | Must | Mọi chuẩn | data/standards | implemented | Registry tách chuẩn | [Registry](02-requirements/standards-registry.md) | local | PDF và mẫu số còn chờ |
| NFR-A11Y-01 | 3 / G0 | Must | Bốn luồng | prototype/sdlc | in_progress | Contrast và smoke | [Thiết kế](03-design/design-system.md) | local | Palette, review chủ dự án và UAT |
| FR-ACC-01 | 4–5 / G1 | Must | Tài khoản email | /tai-khoan | verified_local | Mailpit xác thực/reset, A/B RLS | [G1](evidence/g1.md) | local | OAuth/xóa thuộc G1 mới, chưa chạy staging |
| FR-SYNC-01 | 4–5 / G1 | Must | Event lượt học | /api/study | verified_local | Offline rồi replay không trùng | [G1](evidence/g1.md) | local | Đồng bộ nhiều thiết bị và package boundaries |
| FR-PLAN-01 | 2–5 / G2 | Must | Nhập môn | Pilot src/modules/study | implemented | Test planner, khôi phục nháp qua UI | [Pilot](evidence/sdlc-transition.md) | local | Chuyển lõi, /today, E2E lại |
| FR-LIS-01 / FR-SPK-01 / FR-WRI-01 | 2–5 / G2 | Must | Nhập môn | Pilot Gọi món r2 | implemented | Cue, mic, viết và tình huống mới | [Pilot](evidence/sdlc-transition.md) | local | Review giọng, E2E đầy đủ |
| FR-VOC-01 / FR-DIC-01 / FR-HAN-01 | 2–5 / G2 | Must | Nhập môn | Pilot Gọi món r2 | implemented | Lưu cụm, ôn, nét và nhận diện | [Pilot](evidence/sdlc-transition.md) | local | Tra tại câu, chuẩn lịch ôn và nét |
| CNT-00-ALL-01 | 2–5 / G2 | Must | Nhập môn | Gọi món r2 | draft | Validator, review người Việt và biên tập zh | [Ma trận](curriculum-matrix.md) | local | Chờ người duyệt |
| FR-SPK-AI-01 | 2–5 / G5 | Must | Nghe–nói | packages/ai-router, Speaking Gym | todo | Benchmark STT/hội thoại/coach; ép từng lớp lỗi; tắt mọi AI | [Thiết kế AI](03-design/ai-design.md) | thiết kế | Chưa benchmark, chưa có provider live |

[TASK-0001](tasks/TASK-0001.md) · [Các checkpoint cũ](implementation-ledger.md).
