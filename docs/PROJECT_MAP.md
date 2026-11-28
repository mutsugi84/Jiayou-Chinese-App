# Bản đồ dự án

**Trạng thái** · Chủ dự án đã duyệt palette và bốn luồng G0. Nền Auth/PWA và bài Gọi món chạy trên workspace SDLC. Xem [ledger](ledger.md) và [quyết định đang chờ](OPEN_QUESTIONS.md).

| Khu vực | Hiện có | Đích SDLC |
|---|---|---|
| App, màn học, tài khoản | `apps/web`, `/today`, `/tai-khoan`, `/dev/ui` | Kiểm thiết bị thật và Auth staging theo cổng |
| Lõi, ngôn ngữ, UI | `packages/core`, `lang-zh`, `content-schema`, `ui`, `content/zh` | `ai-router` dành cho G5; dùng fixture ngôn ngữ kiểm lõi |
| Tài khoản, tiến độ, offline | `supabase/`, `apps/web/src/platform/`, `apps/web/public/sw.js` | Giữ lịch sử migration và event revision cũ |
| Chuẩn, giáo trình | [Registry](02-requirements/standards-registry.md), [ma trận 0–9](curriculum-matrix.md) | `data/standards` và `content/zh` có version |
| Thiết kế | [Design Gate](03-design/design-system.md) | Bốn luồng, palette/chốt bởi chủ dự án |
| Kiểm chứng | [G0](evidence/g0.md), [G1](evidence/g1.md), [chuyển SDLC](evidence/sdlc-transition.md) | Dev rồi staging → phát hành đã duyệt |

Guest → kế hoạch → bài → phản hồi → ôn. Thiết bị ghi IndexedDB trước → outbox → API → Postgres/RLS khi có mạng. AI là nhánh tùy chọn, phần học lõi có phương án nội bộ.
