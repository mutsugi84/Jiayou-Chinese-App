# Ledger SDLC

Các trạng thái local bên dưới nói về phạm vi test ghi ở cột bằng chứng. Nghiệm thu cổng mới xét riêng.

| ID | Phase / gate | Ưu tiên | Kỹ năng/cấp | File/route | Trạng thái | Test | Bằng chứng | Môi trường | Blocker |
|---|---|---|---|---|---|---|---|---|---|
| BR-01 | 1–3 / G0 | Must | 0–9 | PROJECT_MAP, Planning | in_progress | Chủ dự án duyệt phạm vi | [Planning](01-planning/vision-scope.md) | local | Giờ/tuần, reviewer, hosting |
| CON-01 | 2 / G0 | Must | Mọi chuẩn | data/standards | implemented | Registry tách chuẩn | [Registry](02-requirements/standards-registry.md) | local | PDF và mẫu số còn chờ |
| NFR-A11Y-01 | 3 / G0 | Must | Bốn luồng | prototype/sdlc | verified_local | Contrast và smoke | [Thiết kế](03-design/design-system.md) | local | Prototype đã duyệt; còn UAT và thiết bị thật |
| FR-ACC-01 | 4–5 / G1 | Must | Tài khoản email | /tai-khoan | verified_local | Mailpit xác thực/reset, A/B RLS | [G1](evidence/g1.md) | local | OAuth/xóa thuộc G1 mới, chưa chạy staging |
| FR-SYNC-01 | 4–5 / G1 | Must | Event lượt học | /api/study | verified_local | Offline rồi replay không trùng | [G1](evidence/g1.md) | local | Đồng bộ nhiều thiết bị và package boundaries |
| FR-PLAN-01 | 2–5 / G2 | Must | Nhập môn | /today, packages/core | verified_local | Test planner, khôi phục nháp qua UI | [G2](evidence/g2.md) | local | Đã kiểm khung 10 phút |
| FR-LIS-01 / FR-SPK-01 / FR-WRI-01 | 2–5 / G2 | Must | Nhập môn | Gọi món r2 | verified_local | Cue, mic mô phỏng, viết và tình huống mới | [G2](evidence/g2.md) | local | Review giọng và thiết bị thật |
| FR-VOC-01 / FR-DIC-01 / FR-HAN-01 | 2–5 / G2 | Must | Nhập môn | Gọi món r2 | verified_local | Lưu cụm, ôn và thử nét đầu | [G2](evidence/g2.md) | local | Chuẩn lịch ôn và nét chờ cổng sau |
| NFR-OFFLINE-01 | 3–5 / G2 | Must | Nhập môn | /today, SW, outbox | verified_local | Lỗi tải rồi tải lại, cold offline, reconnect và phiên sạch nhìn thấy số lượt | [G2](evidence/g2.md) | local | Chưa kiểm iOS/Android thật |
| CNT-00-ALL-01 | 2–5 / G2 | Must | Nhập môn | Gọi món r2 | draft | Validator, review người Việt và biên tập zh | [Ma trận](curriculum-matrix.md) | local | Chờ người duyệt |
| FR-SPK-AI-01 | 2–5 / G5 | Must | Nghe–nói | packages/ai-router, Speaking Gym | todo | Benchmark STT/hội thoại/coach; ép từng lớp lỗi; tắt mọi AI | [Thiết kế AI](03-design/ai-design.md) | thiết kế | Chưa benchmark, chưa có provider live |

[TASK-0001](tasks/TASK-0001.md) · [Các checkpoint cũ](implementation-ledger.md).
