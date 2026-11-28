# ADR-001 · Nền kỹ thuật

G0 chọn static prototype, không cần cài dependency. G1 dự kiến Node LTS, pnpm, Next.js App Router, React/TypeScript strict, Supabase Auth/Postgres/RLS, SQL migration qua CLI, IndexedDB/Dexie, Vitest và Playwright. Ghim version sau spike install/build và ghi lockfile. Cloudflare/OpenNext là ứng viên sau kiểm chứng adapter và chi phí.

G1 dùng project local riêng, app auth chỉ có publishable key, kiểm grant cùng RLS, và test hai người dùng trên luồng đọc/ghi. Tra CLI docs trước khi chốt config vì phiên bản CLI có thể sinh định dạng khác. Đối chiếu trước khi thiết lập staging.

[Supabase changelog](https://supabase.com/changelog.md) · [Local development](https://supabase.com/docs/guides/local-development)
