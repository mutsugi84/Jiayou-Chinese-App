# Benchmark AI · kế hoạch, chưa có số đo live

Chọn model riêng cho STT, đối thoại và góp ý. Bộ test gồm tối thiểu 30 prompt zh theo cấp và 30 bản ghi giọng Việt có quyền, có mẫu ngắn/dài, nhiễu, vùng giọng và xen tiếng Việt. Thêm bộ tạo lỗi 429, 5xx, timeout, JSON sai, tắt từng model và tắt toàn bộ AI. Probe điều khoản chính thức ở thời điểm chọn.

Xếp hạng trước khi chạy: loại lớp thiếu ngân sách/quyền; loại lớp sai mức độ/ngữ nghĩa hoặc dữ liệu cấu trúc; trong nhóm đạt ưu tiên p95 và hiệu suất quota. Đo CER theo normalization ghi lại, chính xác rubric, tự nhiên, thời gian token đầu/trọn lượt, fallback và việc chuyển mode giữ trạng thái. Người có chuyên môn đối chiếu subset. Tách số live, mock và chưa đo.
