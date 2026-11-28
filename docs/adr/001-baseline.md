# ADR-001 · Nền kỹ thuật

G0 chọn static prototype, không cần cài dependency. G1 dự kiến Node LTS, pnpm, Next.js App Router, React/TypeScript strict, Supabase Auth/Postgres/RLS, SQL migration qua CLI, IndexedDB/Dexie, Vitest và Playwright. Ghim version sau spike install/build và ghi lockfile. Cloudflare/OpenNext là ứng viên sau kiểm chứng adapter và chi phí.

G1 dùng project local riêng, app auth chỉ có publishable key, kiểm grant cùng RLS, và test hai người dùng trên luồng đọc/ghi. Tra CLI docs trước khi chốt config vì phiên bản CLI có thể sinh định dạng khác. Đối chiếu trước khi thiết lập staging.

G1 đã chọn Node 22, pnpm 12.23.0, Next.js 16.4.6, React 19.3.1, TypeScript 5.9.3 và Supabase CLI 3.4.0 với Postgres 17. Ghim package qua lockfile. Sử dụng IndexedDB trực tiếp với một object store trong lát cắt này. Test nền dùng Node test runner và Edge DevTools. Đánh giá Dexie, Vitest và Playwright khi mở rộng hợp đồng lưu trữ và test đa trình duyệt.

[Supabase changelog](https://supabase.com/changelog.md) · [Local development](https://supabase.com/docs/guides/local-development)
