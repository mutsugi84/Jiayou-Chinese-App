# Implementation ledger

Môi trường G0 là Windows local. Chủ thực thi là Codex. Học liệu G0 ở trạng thái draft.

| Task | Yêu cầu | Kỹ thuật | Học liệu | Tiêu chí và bằng chứng |
|---|---|---|---|---|
| G0-01 | Repo mới độc lập | verified_local | n/a | Git main và origin đúng repo, README và ignore. Chi tiết toolchain tại [G0](evidence/g0.md). |
| G0-02 | §11 quản lý | verified_local | n/a | AGENTS, rules, ADR, route map, owner actions và ledger. |
| G0-03 | §2–3 nguồn, coverage, quyền | verified_local | draft | Registry có trạng thái, bản đồ 0–9, fixture Gọi món và rule review. Mapping chính thức và quyền asset chờ kiểm theo bản. |
| G0-04 | PLAN-01 / LES / §8 | verified_local | draft | Ba màn, câu mẫu và nhận phản hồi. |
| G0-05 | §12 smoke và bàn giao | verified_local | draft | [Kết quả và giới hạn](evidence/g0.md). |

## Truy vết G0

Người mới muốn gọi đúng món và số lượng → LES, outcome JIAYOU-INTRO-ORDER-01 → Hôm nay mở Bài học rồi Phản hồi → fixture jiayou-intro-order rev 1 → một bát mì làm mẫu, hai cốc trà làm tình huống mới → smoke fixture và luồng trình duyệt ghi tại evidence. Kết quả chỉ đo nhận diện lựa chọn trong demo.

## Hàng đợi G1

| Task | Owner dự kiến | Phạm vi và phụ thuộc | Acceptance |
|---|---|---|---|
| G1-01 | Codex | Spike Node/pnpm/Next; cần truy cập registry. Ghim runtime/lockfile, app shell và CI. | Install frozen, lint, typecheck, build và routes chạy. |
| G1-02 | Codex | Supabase local; cần Docker API. Migrations, auth và RLS. | Register/reset inbox dev, test guest và account A/B. |
| G1-03 | Codex | Local storage, PWA shell, outbox và hợp đồng event; dựa vào shell và schema G1. | Lưu và replay retry không nhân bản, tách namespace guest/user, có trạng thái đồng bộ. |
