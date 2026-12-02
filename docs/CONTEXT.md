# CONTEXT · gói đọc nhanh cho phiên mới (≤ 150 dòng)

Đọc file này trước, rồi mục liên quan trong [Master Prompt](../Jiayou-Chinese-Master-Prompt.md) (§0, §13 và mục của task). Không đọc lại cả Master Prompt.

## 1. Đang ở đâu (cập nhật 01/12/2026)

| Cổng | Trạng thái |
|---|---|
| P0 nền | Xong (token, quy tắc, quyết định D1–D13, registry chuẩn) |
| P1 vòng học lõi | Code xong, `pnpm g1:verify` xanh. **Còn nợ chủ dự án:** dùng 7 ngày + [dogfood-log](dogfood-log.md); duyệt 14 bài là tùy chọn ([phiếu](content-review-packet.md)) |
| P1.5 bản sắc Đèn lồng | B-01 xong: Hôm nay có ô tra từ, ôn nhanh, lưới cấp thật, trang `/nguon` |
| P2 | Các route đã tích hợp và kiểm tra local, G2 còn mở. Xem [bằng chứng](evidence/p2/README.md). |
| P3 → P7 | Theo dõi riêng theo các nhánh triển khai. |

Việc kế tiếp theo Master Prompt §14.3–14.4: staging (A-01), registry HSK `verified` (D-01), planner (C-01), tự dùng thử đối thủ (F-02 còn mở).

## 2. Lệnh

Dùng PowerShell, Node 22, Docker Desktop chạy (Supabase local riêng của Jiayou: `supabase_*_jiayou-chinese`).

```powershell
npm.cmd run lint ; npm.cmd run typecheck ; npm.cmd test      # nhanh
npm.cmd run build
npm.cmd exec --yes --package=pnpm@12.23.0 -c 'pnpm g1:verify'  # cổng đầy đủ, chậm (E2E, axe, ảnh, Lighthouse)
npm.cmd run contrast                                           # đọc token từ packages/ui/tokens/phase1.css
```

`g1:verify` ghi log vào `docs/evidence/final/`. Chạy lẻ: `test:e2e`, `test:e2e:ai-off`, `test:axe`, `test:visual`.

## 3. Cấu trúc

```
apps/web/src/app          route (page.tsx mỏng: ghép component)
apps/web/src/modules      home, phase1 (catalog, lesson, review), study (cũ G2, không gắn route P1)
apps/web/src/i18n/vi.json mọi chuỗi UI (không hard-code chuỗi mới)
packages/core             srs (ts-fsrs 5.2.0), lesson-engine, continue-selector, seeded-rng, plan
packages/lang-zh          pinyin, biến điệu
packages/content-schema   Zod cho catalog và sự kiện học
packages/ui               tokens (phase1.css, experience.css), component, mascot Tiểu Long
content/zh/phase1         catalog.json (14 bài), dictionary.json
supabase/migrations       schema + RLS (mọi bảng bật RLS)
tests/                    unit (*.test.mjs) + e2e (tests/e2e/*.spec.mjs, Playwright trên Edge)
legacy/                   G2 cũ đóng băng; legacy/rights-pending/ bị Git bỏ qua (49 tệp chưa rõ quyền)
```

## 4. Quy ước hay sai

- Token màu chỉ ở `packages/ui/tokens/*.css`; component không dùng hex rời (ngoại lệ có sẵn: chữ trên nền vàng).
- Chuỗi mới → `vi.json`. Số/ngày HSK chưa `verified` → không hiển thị.
- Nội dung tối đa `auto-checked` (nhãn "Thử nghiệm"). **Không tự gán `owner-reviewed`/`expert-reviewed`.**
- `setState` trực tiếp trong `useEffect` bị lint chặn: dùng `queueMicrotask` (xem `home-greeting.tsx`).
- Trang tĩnh giữ tĩnh: đọc `?q=` ở client, không dùng `searchParams` server.
- Chỉ online: service worker chỉ cache app shell + `/offline`, không cache bài học.
- E2E chọn link bài bằng `main a[href="/lesson"]`: đừng đặt link khác có đúng href đó trên trang chủ.
- Git Windows đổi dòng LF↔CRLF; cảnh báo "LF will be replaced by CRLF" là bình thường.
- Bí mật chỉ ở `.env.local` (đã ignore). `secrets:check` chạy trong `test:g1-security`.

## 5. Chưa có / không làm

Âm thanh thật, review người thật, staging/production của Jiayou, thiết bị thật, Google OAuth (code giữ, nút tắt), AI router, chữ Hán/nét, đọc phân cấp, Speaking Gym, trung tâm thi. Không offline học, không native, không thanh toán.

## 6. Khi bị kẹt

Sửa lỗi theo Master Prompt §13.6: tái hiện bằng test → ≤ 3 giả thuyết → sửa tối thiểu → test hồi quy → quá 3 lần không tiến triển thì dừng và ghi blocker vào [handoff](handoff.md).
