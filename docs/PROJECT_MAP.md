# Bản đồ dự án

**Trạng thái** · G0 đang duyệt lại theo SDLC. G1 có nền Auth/PWA chạy local tại `aca54c7`. G2 có pilot chưa tích hợp. Xem [ledger](ledger.md) và [quyết định đang chờ](OPEN_QUESTIONS.md).

| Khu vực | Hiện có | Đích SDLC |
|---|---|---|
| App, màn học, tài khoản | `src/app`, `src/modules/study` | `apps/web`, app shell, `/today`, `/dev/ui` |
| Lõi, ngôn ngữ, UI | Logic và dữ liệu pilot ở `src/modules/study`, token thiết kế đang ở `packages/ui/tokens` | `packages/core`, `lang-zh`, `content-schema`, `ui`, `ai-router` |
| Tài khoản, tiến độ, offline | `supabase/`, `src/platform/`, `public/sw.js` | Giữ lịch sử migration; kiểm tương thích khi chuyển workspace |
| Chuẩn, giáo trình | [Registry](02-requirements/standards-registry.md), [ma trận 0–9](curriculum-matrix.md) | `data/standards` và `content/zh` có version |
| Thiết kế | [Design Gate](03-design/design-system.md) | Bốn luồng, palette/chốt bởi chủ dự án |
| Kiểm chứng | [G0](evidence/g0.md), [G1](evidence/g1.md), [chuyển SDLC](evidence/sdlc-transition.md) | Dev rồi staging → phát hành đã duyệt |

Guest → kế hoạch → bài → phản hồi → ôn. Thiết bị ghi IndexedDB trước → outbox → API → Postgres/RLS khi có mạng. AI là nhánh tùy chọn, phần học lõi có phương án nội bộ.
