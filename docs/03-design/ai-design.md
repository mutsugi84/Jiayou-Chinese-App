# AI cho Speaking Gym

INV-01 cập nhật yêu cầu tích hợp AI thật, ưu tiên nghe–nói. G5 triển khai Free Talk, Coach và Mission sau benchmark. G0–G4 giữ luồng nội bộ để học được khi AI tắt hoặc mất mạng.

| Tác vụ | Cách chọn chính và dự phòng | Hết tất cả lớp |
|---|---|---|
| STT Hoa ngữ | Model nhanh đạt chuẩn CER trên giọng Việt → provider độc lập đã test → STT cục bộ nếu thiết bị đáp ứng | Tự nghe, đối chiếu mẫu, gõ hoặc chọn kịch bản |
| Hội thoại nói | Model nhanh giữ đúng vai và cấp → model/provider độc lập có cùng hợp đồng nhiệm vụ | Chuyển sang kịch bản, giữ trạng thái nhiệm vụ và bản ghi cục bộ |
| Coach/rubric | Model cho JSON ổn định → provider đã kiểm cùng rubric | Rubric tĩnh và tự đánh giá; cần đủ dữ liệu mới nhận xét âm/thanh |
| Phát giọng | Audio chuẩn bị trước có quyền → voice thiết bị có hỗ trợ và nhãn | Transcript, Pinyin và luyện tự nói |

Registry server-only theo tác vụ, ghi phiên bản, vùng, chính sách dữ liệu, hạn mức xác minh và điều kiện miễn phí. Chỉ chọn lớp có dữ liệu/giấy phép phù hợp và không cần thẻ hay bật billing; cứ mỗi lần đổi điều khoản phải xét lại. Bản ghi giọng chỉ gửi khi có đồng thuận. Gọi tuần tự, cùng một lượt không gửi song song nhiều nơi. Timeout và deadline chung, circuit breaker, Retry-After, backoff/jitter, ngân sách theo tác vụ/người, giới hạn concurrency và parse/validate JSON. Provider hết quota, lỗi 5xx hoặc timeout có thể chuyển lớp; 4xx cấu hình hoặc quyền dữ liệu cần báo trạng thái phù hợp. Thông tin riêng mặc định không cache qua người.

Chọn theo [benchmark](../ai-benchmark.md), chưa ghim tên model hoặc quota khi chưa đo. Đo tỉ lệ hoàn thành bằng AI, tỉ lệ rơi về kịch bản, độ trễ P50/P95, CER, schema pass, lỗi hiểu nghĩa và khả năng duy trì lượt khi ép từng provider lỗi. Mục tiêu là tiếp tục hoàn thành nhiệm vụ kể cả khi mọi lớp AI gián đoạn.
