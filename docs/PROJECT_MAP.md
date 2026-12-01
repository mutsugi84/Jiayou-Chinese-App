# Bản đồ dự án

Nguồn sự thật: [Master Prompt Final](../Jiayou-Chinese-Master-Prompt.md). Đọc nhanh: [CONTEXT](CONTEXT.md).

| Khu vực | Ở đâu | Ghi chú |
|---|---|---|
| App, màn học, tài khoản | `apps/web` | Next.js App Router; chuỗi UI ở `src/i18n/vi.json` |
| Lõi học (SRS, lesson engine) | `packages/core` | Hàm thuần, có test |
| Pinyin, thanh điệu | `packages/lang-zh` | |
| Schema nội dung | `packages/content-schema` | Zod |
| Giao diện, token, Tiểu Long | `packages/ui` | Token ở `tokens/*.css` |
| Học liệu | `content/zh/phase1` | 14 bài, nhãn "Thử nghiệm" |
| Chuẩn năng lực | `data/standards`, [source-registry](source-registry.md), [ma trận](curriculum-matrix.md) | Mọi số liệu HSK còn `needs_verification` |
| CSDL, RLS | `supabase/migrations` | Supabase local riêng của Jiayou |
| Test | `tests/` | Unit + Playwright (`tests/e2e`) |
| G2 cũ đóng băng | `legacy/`, `apps/web/src/modules/study` | Không gắn route Phase 1; `legacy/rights-pending/` bị Git bỏ qua |

| Cần tra | Tài liệu |
|---|---|
| Đang ở cổng nào, làm gì tiếp | [ledger](ledger.md), [handoff](handoff.md) |
| Quyết định đã chốt | [decision-log](decision-log.md) |
| Điểm đang chờ chủ dự án | [OPEN_QUESTIONS](OPEN_QUESTIONS.md), [owner-actions](owner-actions.md), [FINAL-HUMAN-TODO](../FINAL-HUMAN-TODO.md) |
| Bằng chứng G1 | [G1-STATE](G1-STATE.md), [evidence/final](evidence/final/) |
| Quy tắc | [rules](rules/), [design](design/README.md) |
| Nghiên cứu đối thủ | [competitors](research/competitors.md) |
| Rủi ro | [risk-register](risk-register.md) |

Luồng dữ liệu (chỉ online): khách học trong trình duyệt → đăng nhập magic link → sự kiện học gửi theo lô, idempotent → Postgres/RLS. AI là nhánh tùy chọn; phần học lõi không gọi AI.
