# Jiayou Chinese

PWA học tiếng Trung phổ thông miễn phí cho người Việt, từ Nhập môn tới HSK 9. G1 là bản thử local với bài Gọi món nháp.

## Chạy trên Windows

Dùng Node 22 và PowerShell. Docker Desktop cần chạy khi thử tài khoản.

```powershell
npm.cmd exec --yes --package=pnpm@12.23.0 -c 'pnpm install --frozen-lockfile'
npm.cmd exec --yes --package=supabase@3.4.0 -c 'supabase start'
```

Lấy Project URL và Publishable key từ Supabase local, sao chép `.env.example` thành `.env.local` và điền hai giá trị. Mở Mailpit tại http://127.0.0.1:55324 để xác thực email và đặt lại mật khẩu. Có thể chạy giao diện ở chế độ guest khi chưa điền cấu hình Supabase.

```powershell
npm.cmd run dev
```

Mở http://127.0.0.1:3000. Dùng build production local để thử service worker.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run start
```

Sau khi app và Supabase chạy, có thể chạy smoke qua Edge trên Windows. Kiểm thử tạo hai tài khoản giả lập và gửi email vào Mailpit local.

```powershell
node --env-file=.env.local tests/g1-browser.mjs
```

Dừng app bằng Ctrl+C. Dừng stack Supabase của dự án bằng `npm.cmd exec --yes --package=supabase@3.4.0 -c 'supabase stop'`.

Xem [ledger](docs/implementation-ledger.md), [phạm vi](docs/product.md), [bằng chứng G1](docs/evidence/g1.md) và [ảnh G0](docs/evidence/g0.md). Prototype gốc G0 vẫn có thể chạy bằng `node scripts/serve.mjs`.
