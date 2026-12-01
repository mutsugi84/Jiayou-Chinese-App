# Môi trường thử (staging) · A-01

Tạo 01/12/2026. Dành riêng cho Jiayou, **không dùng chung** với Chinese-Compass. Gói miễn phí, không bật billing.

| Dịch vụ | Tên / mã | Ghi chú |
|---|---|---|
| GitHub | `mutsugi84/Jiayou-Chinese-App` (`main`, `dev`) | Remote `origin`. Repo cũ đổi tên `old-origin`, không push vào đó |
| Supabase | `jiayou-chinese`, ref `dpbvozxvlkukgmaaeqhw`, vùng ap-southeast-1 | Tổ chức "IT7684's Org", gói Free. 3 migration đã áp dụng, RLS bật 8/8 bảng |
| Vercel | `jiayou-chinese`, thư mục gốc `apps/web`, Node 22 | Địa chỉ: https://jiayou-chinese-kappa.vercel.app |

## Bí mật

Chỉ nằm ở `.env.staging.local` (Git bỏ qua) và biến môi trường của Vercel. Không ghi vào tài liệu, chat hay log.
Biến trên Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `JIAYOU_APP_ORIGIN`, `JIAYOU_ENABLE_GOOGLE_OAUTH=0`. Xóa tài khoản qua admin chỉ chạy ở local (code chặn ở staging).

## Việc lặp lại (PowerShell, từ thư mục gốc)

```powershell
# Deploy bản mới (Vercel build trên máy chủ)
npx --no-install vercel deploy --prod --yes

# Áp dụng migration mới (đọc mật khẩu DB từ .env.staging.local)
npm.cmd exec --yes --package=supabase@3.4.0 -c 'supabase db push --remote --dry-run -p <mật-khẩu-DB>'
npm.cmd exec --yes --package=supabase@3.4.0 -c 'supabase db push --remote -p <mật-khẩu-DB> --yes'
```

Trước mỗi lệnh có ghi vào dịch vụ thật, kiểm tra dòng `Target: project jiayou-chinese (dpbvozxvlkukgmaaeqhw)`.

## Lưu ý quan trọng

- Địa chỉ `jiayou-chinese.vercel.app` **không phải của Jiayou** (người khác đang dùng). Địa chỉ thật là `jiayou-chinese-kappa.vercel.app`. Luôn lấy địa chỉ từ kết quả `vercel deploy` rồi mới đặt `JIAYOU_APP_ORIGIN` và `site_url`/`additional_redirect_urls` của Supabase; đặt sai thì link đăng nhập trong email chuyển người dùng sang trang lạ.
- Vercel đang bật **Deployment Protection** (khách phải đăng nhập Vercel mới xem được). Muốn mở công khai cho người học thử: Project → Settings → Deployment Protection, hoặc nhờ agent tắt bằng API. Chưa tắt vì chưa có người duyệt mở ra ngoài.

## Giới hạn đã biết (gói Free)

- **Không đổi được mẫu email** (xác thực, đặt lại mật khẩu) nếu chưa cấu hình SMTP riêng: email đăng nhập tạm dùng mẫu tiếng Anh mặc định của Supabase, và Supabase chỉ cho gửi rất ít email mỗi giờ.
- **Chưa có SMTP thật.** Cần một dịch vụ gửi mail (ví dụ Resend) và khóa của chủ dự án để magic link gửi ổn định cho nhiều người.
- Cấu hình đăng nhập (địa chỉ quay lại, độ dài mật khẩu, khoảng cách email 60 giây) đã đẩy từ bản sao của `supabase/config.jsonc` không có phần mẫu email.
- Vercel chưa tự kết nối với GitHub (ứng dụng Vercel chưa có quyền vào repo mới): hiện deploy bằng CLI.
- Google OAuth tắt.

## Việc còn lại của A-01

1. Kiểm thử A/B hai tài khoản và magic link trên staging (RLS đã bật, chưa chạy bộ test trên bản thật).
2. Cấp quyền cho ứng dụng Vercel vào repo để deploy tự động khi push.
3. SMTP thật và mẫu email tiếng Việt.
