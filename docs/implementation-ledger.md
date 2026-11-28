# Implementation ledger

Lịch sử G0/G1 theo checkpoint cũ. Trạng thái và yêu cầu hiện hành nằm tại [ledger SDLC](ledger.md).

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

## G1

| Task | Owner | Phạm vi | Kỹ thuật |
|---|---|---|---|
| G1-01 | Codex | Node 22, pnpm 12, Next 16, app shell, CSS tokens và CI. | verified_local · frozen install, lint, typecheck, build và luồng bài. |
| G1-02 | Codex | Supabase local riêng; migrations, email, quyền guest/authenticated. | verified_local · Mailpit xác thực/reset, guest và A/B RLS. |
| G1-03 | Codex | IndexedDB, manifest, service worker, pack revision và outbox. | verified_local · cold offline, reload, nhập lượt khách, reconnect và replay chống trùng. |

[Bằng chứng G1](evidence/g1.md). Học liệu vẫn là draft. CI trên GitHub và staging nằm ngoài lần kiểm local.

## Hàng đợi G2

| Task | Phạm vi | Acceptance |
|---|---|---|
| G2-01 | Onboarding, scheduler và Hôm nay | Chọn mục tiêu và 10 phút, vào bài hợp điều kiện, mở lại đúng điểm dừng. |
| G2-02 | Unit Gọi món và hợp đồng pack tải về | Nghe có cue, tra theo ngữ cảnh, luyện nói/viết/chữ, nhiệm vụ mới và phản hồi. Manifest/version/hash xác minh trước khi kích hoạt. |
| G2-03 | Kiểm luồng người học và thiết bị | Guest → offline cold start → AI-off → account/sync. Kiểm touch/bàn phím và nội dung nháp hoặc đã review đúng revision. |
