# Nguồn và quyền

- Học liệu Gọi món nội bộ dựa trên câu thoại do dự án soạn. G2 có WAV tổng hợp cục bộ qua eSpeak NG Mandarin; bản dùng cho demo với nhãn giọng tổng hợp, chờ người có chuyên môn nghe và duyệt trước công bố. Engine không nằm trong runtime. [eSpeak NG](https://github.com/espeak-ng/espeak-ng)
- PDF, đề, video và dataset ngoài hiện được ghi như tài liệu tham chiếu. Mỗi tài liệu cần điều kiện sử dụng, attribution và review trước khi nhập hoặc phân phối. [Source Registry](source-registry.md)

## Dữ liệu thứ tự nét chữ Hán

- Nguồn: gói npm `hanzi-writer-data` 2.0.1 (https://github.com/chanind/hanzi-writer-data), dữ liệu từ Make Me a Hanzi (https://github.com/skishore/makemeahanzi), trích từ phông Arphic Technology. Chỉ các chữ HSK 1 được đưa vào `content/zh/strokes/`.
- Giấy phép: Arphic Public License (Copyright (C) 1999 Arphic Technology Co., Ltd.). Nguyên văn trong `content/zh/strokes/ARPHICPL.TXT`, ghi công trong `content/zh/strokes/LICENSE.md`.
- Ràng buộc: giữ tệp giấy phép nguyên vẹn; bản sửa đổi phải có thông báo thay đổi và được công bố tự do theo cùng giấy phép (share-alike), nên quyết định D8 không áp dụng cho thư mục này; hiển thị ghi công. Chi tiết: [ADR-005](adr/ADR-005-stroke-data.md).
