# ADR 0003 · Workspace pnpm

**Bối cảnh.** App local và pilot G2 có luồng học, Auth và outbox hoạt động trên một app gốc. SDLC yêu cầu biên giữa UI, lõi và ngôn ngữ.

**Quyết định.** Chuyển Next.js và asset phục vụ web vào `apps/web`. Dùng workspace pnpm cho core, lang-zh, content-schema, ui và biên ai-router. JSON Gọi món ở `content/zh`. Next transpile các package TS cần cho web. Lệnh gốc nạp env trước khi chạy CLI, vì cờ Node nạp env truyền sang build worker gây lỗi trên máy Windows này. Lint kiểm chiều import của core và lang-zh.

**Hệ quả và đường lui.** Giữ cổng 3000, route gốc, tên IndexedDB, khóa outbox và migration Supabase. Bổ sung /today và cache shell của route này. Khi cần hồi lui, chạy build của commit trước tại cổng khác để đối chiếu đường học, rồi quay lại mã đã kiểm. Không reset DB. Chính sách nâng revision và thiết bị thật cần kiểm ở các cổng kế tiếp.
