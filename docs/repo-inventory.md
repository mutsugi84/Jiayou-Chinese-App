# Kiểm kê repo trước nghiệm thu G1

01/12/2026 · checkout chính `209715f` và nhánh `feat/p1-g1` tại `816d435` trước lượt triển khai. Kiểm kê ba cấp, bỏ cache và dependency. Hàng tài nguyên ngoài Phase 1 được giữ để bảo toàn bằng chứng và quyền.

| Mục ở gốc | Phân loại | Xử lý |
|---|---|---|
| `.git`, `.github` | GIỮ | Git và workflow của Jiayou. Workflow hiện chạy install, lint, typecheck, unit và build. |
| `apps/` | GIỮ | `web/src` là ứng dụng. `web/public` chỉ phục vụ tài nguyên được phép công khai. Nhóm HSK chưa xác minh quyền đã ra ngoài đường dẫn này. |
| `content/` | GIỮ | `zh` chứa học liệu, bản nháp, tra từ và nguồn ghi công. Gói mẫu không hợp lệ chỉ dùng làm fixture. |
| `data/` | GIỮ | `standards` dùng để tra cứu theo phiên bản. Chỉ dữ kiện verified được cấp sang runtime. |
| `docs/` | GIỮ | Handoff, quyết định, audit, bằng chứng, phiếu duyệt và bản sao Master Prompt. `_archive` giữ tài liệu cũ. |
| `packages/` | GIỮ | Core, ngôn ngữ, schema và UI; router AI nằm ngoài luồng G1. |
| `prototype/` | ĐÓNG BĂNG | `sdlc` là bản xem trước và fixture smoke test. Giữ tại chỗ cho kiểm thử hiện có, nằm ngoài ứng dụng Next.js. |
| `scripts/`, `tools/` | GIỮ | `scripts` chạy app/browser/CI. `tools/check-contrast.ts` kiểm CSS của Phase 1 theo §11.2. |
| `supabase/`, `tests/` | GIỮ | Migration, mẫu thư, SQL RLS và các suite kiểm thử. Giữ lịch sử migration. |
| `legacy/rights-pending/` | ĐÓNG BĂNG | 49 tệp quyền chưa rõ ở checkout chính, chuyển ra khỏi public và Git bỏ qua. |
| `legacy/g2/packs/` | ĐÓNG BĂNG | Fixture WAV Gọi món giữ checksum, đã rời Next.js public trên nhánh G1. |
| `content-validation-report.json` | DI CHUYỂN khi tạo lại | Báo cáo lịch sử ở checkout chính có 1 ca đạt và 1 fixture lỗi. Báo cáo mới của G1 sẽ nằm trong `docs/evidence/`. |
| `Jiayou-Chinese-Master-Prompt.md`, `AGENTS.md`, `FINAL-HUMAN-TODO.md`, `README.md` | GIỮ | Bản luật ở gốc, hướng dẫn agent, nhiệm vụ người thật và hướng dẫn chạy. |
| `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `eslint.config.mjs`, `.lighthouserc.cjs`, `.gitignore` | GIỮ | Cấu hình build, dependency và cổng kiểm tra. |
| `.env.example`, `.env.local` | GIỮ | Mẫu được theo dõi. Biến thật chỉ lưu local và bị Git bỏ qua. |
| `.jiayou-preview/`, `.next/`, `.lighthouseci/`, `node_modules/`, `next-env.d.ts`, `tsconfig.tsbuildinfo` | BỎ khỏi commit | Checkout phụ và đầu ra tạm. Giữ file local cần thiết để tái lập. |

## Baseline tự chạy

- [Install lần đầu](evidence/baseline/install.log) gặp lỗi quyền khóa store. [Lần thử lại](evidence/baseline/install-retry.log) chạy frozen lockfile với pnpm 12.23.0.
- [Typecheck](evidence/baseline/typecheck.log), [lint](evidence/baseline/lint.log), [unit](evidence/baseline/unit.log) và [build](evidence/baseline/build.log) exit 0 trên nhánh G1.
- [Content-check](evidence/baseline/content-check.log) báo chưa có script. [Playwright](evidence/baseline/playwright.log) báo chưa có lệnh trong workspace.
- [Lighthouse](evidence/baseline/lighthouse.log) qua 21 lượt trên 7 route production local ở cổng 3107, exit 0. Tương tác mô phỏng ≤16 ms và vẫn cần đo lại trên bản có học liệu được duyệt.
