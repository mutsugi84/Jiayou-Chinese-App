# R-04 · Khung pháp lý cho chế độ Nhí

## Tình trạng

- Chế độ Nhí **chưa được bật**.
- Không thu tên thật, địa chỉ, ảnh, âm thanh trẻ hoặc dữ liệu liên lạc trẻ.
- Luồng hiện tại chỉ lưu khung đồng ý trong phiên UI; không gửi dữ liệu lên máy chủ.

## Cần xác minh luật

- Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân: xác minh tuổi, phạm vi dữ liệu trẻ, nghĩa vụ thông báo và xử lý đồng ý bằng nguồn chính thức.
- Luật Trẻ em Việt Nam: xác minh quyền đồng ý/đồng ý phụ huynh theo độ tuổi và bối cảnh dịch vụ.
- Luật bảo vệ dữ liệu cá nhân khi có hiệu lực áp dụng: xác minh nguồn chính thức tại thời điểm phát hành.

## Đồng ý phụ huynh

Luồng khung yêu cầu ba điều: phụ huynh xác nhận giám sát, xác nhận độ tuổi, cam kết thu tối thiểu. Khung này chưa thay thế tư vấn pháp lý và chưa ghi consent server.

## Cổng mở

Chỉ mở `kids_mode` sau khi có tư vấn pháp lý, quy tắc độ tuổi/consent, retention/delete/export, moderation, QA thiết bị và owner approval. Không có AI tự do, quảng cáo hoặc liên kết ngoài trong giao diện Nhí.
