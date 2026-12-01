# Jiayou Chinese 加油

Web + PWA học tiếng Trung miễn phí cho người Việt, từ Nhập môn tới HSK 9. **Chỉ học khi có mạng**; AI là phần thêm, tắt AI vẫn học được. Hiện là bản **Thử nghiệm** (Phase 1 + 1.5): 14 bài Pinyin và HSK 1, ôn tập FSRS, tra từ, báo lỗi nội dung, đăng nhập bằng magic link.

Đặc tả duy nhất: [Master Prompt](Jiayou-Chinese-Master-Prompt.md). Đọc nhanh: [CONTEXT](docs/CONTEXT.md). Việc kế tiếp: [ledger](docs/ledger.md).

## Chạy trên Windows

Cần Node 22, PowerShell và Docker Desktop (cho Supabase local riêng của Jiayou).

```powershell
npm.cmd exec --yes --package=pnpm@12.23.0 -c 'pnpm install --frozen-lockfile'
npm.cmd exec --yes --package=supabase@3.4.0 -c 'supabase start'
```

Lấy Project URL và Publishable key từ Supabase local, sao chép `.env.example` thành `.env.local` và điền hai giá trị. Mở Mailpit tại http://127.0.0.1:55324 để nhận email xác thực. Không điền cấu hình thì chạy được ở chế độ khách.

```powershell
npm.cmd run dev        # http://127.0.0.1:3000
```

## Kiểm tra

```powershell
npm.cmd run lint ; npm.cmd run typecheck ; npm.cmd test ; npm.cmd run build
npm.cmd exec --yes --package=pnpm@12.23.0 -c 'pnpm g1:verify'   # cổng đầy đủ: E2E, AI tắt, axe, ảnh, Lighthouse, RLS
```

Dừng Supabase: `npm.cmd exec --yes --package=supabase@3.4.0 -c 'supabase stop'`.

## Quy tắc ngắn

Không bí mật trong repo (`.env*` bị bỏ qua). Nội dung chưa có người thật duyệt phải ghi "Thử nghiệm". Không sao chép học liệu của app khác. Chi tiết: [AGENTS.md](AGENTS.md).
