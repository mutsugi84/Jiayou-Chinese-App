# Runbook vận hành P4

## AI hỏng

1. Tắt router AI ở cấu hình server; không sửa lõi thi.
2. Chuyển người học sang luyện theo dạng, Shadowing hoặc form tự soạn.
3. Ghi thời điểm, provider, mã lỗi và số người bị ảnh hưởng.
4. Không lộ prompt, tên, email hoặc key trong log.

## Hết quota DB hoặc nhà cung cấp

1. Kiểm tra hạn mức Supabase và nhà cung cấp.
2. Ở mức 70% tiêu thụ, hiển thị cảnh báo không làm gián đoạn.
3. Ở 90%, chuyển sang giảm tải và đường thay thế không AI.
4. Không tự nhân đôi quota, bật billing hoặc giả định giới hạn.

## Lộ bí mật

1. Thu hồi key tại nơi quản trị provider.
2. Xoay key mới ở server environment, không commit key.
3. Xoá bản sao log/chụp màn hình chứa secret.
4. Kiểm secrets scan và ghi bằng chứng thu hồi.

## Nội dung sai

1. Ẩn revision lỗi sau khi xác nhận; giữ attempt cũ.
2. Thông báo phạm vi sai và mở action "Báo lỗi".
3. Sửa bằng revision mới, validator xanh và quyền rõ.
4. Không tự gán owner-reviewed/expert-reviewed.

## Khiếu nại dữ liệu

1. Xác nhận yêu cầu và tài khoản.
2. Xuất dữ liệu trước nếu người dùng yêu cầu.
3. Xóa theo quy trình staging/local đã xác nhận; production chỉ khi đã duyệt.
4. Ghi audit cục và thời gian xử lý.
