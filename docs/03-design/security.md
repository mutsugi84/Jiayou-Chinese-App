# Bảo mật và quyền riêng tư

STRIDE baseline: giả mạo session → callback allowlist và session server; sửa event → validation/idempotency và RLS; chối bỏ → audit admin có quyền; lộ dữ liệu → scope, header no-store và media riêng; từ chối dịch vụ → body limit/quotas; leo quyền → quyền tối thiểu và kiểm A/B. Chưa có review độc lập cho OAuth/xóa hoặc policy trẻ em. Tách dev/staging/prod; chỉ admin có audit mới hỗ trợ thao tác nhạy cảm.
