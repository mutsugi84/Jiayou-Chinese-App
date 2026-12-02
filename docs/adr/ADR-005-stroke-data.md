# ADR-005: Dữ liệu thứ tự nét cho luyện viết

- **Trạng thái:** Chấp nhận (chờ chủ dự án xác nhận lần cuối về pháp lý)
- **Phạm vi:** P2-C1, `content/zh/strokes/`, `scripts/fetch-strokes.mjs`

## Bối cảnh

Tính năng luyện viết cần thứ tự và hướng từng nét của chữ Hán HSK 1 để chấm nét xác định, không dùng AI. Cần dữ liệu có quyền phân phối lại trong repo và ứng dụng.

## Phương án đã xét

1. **Dùng `hanzi-writer-data` 2.0.1.** Có đủ nét (`strokes`) và đường trục (`medians`) cho nhiều nghìn chữ. Dữ liệu gốc từ Make Me a Hanzi, trích từ phông Arphic, theo Arphic Public License (APL). Chọn phương án này.
2. **Tự vẽ nét.** Không vướng giấy phép nhưng tốn công lớn, dễ sai thứ tự nét, không có người kiểm.
3. **Dùng phông OFL để vẽ chữ mẫu.** Giấy phép dễ, nhưng phông chỉ có hình chữ, không có thứ tự và hướng nét nên không chấm nét được. Chỉ phù hợp làm chữ nền.

## Kết luận về giấy phép

Gói npm khai báo `SEE LICENSE IN ARPHICPL.TXT`; README gói ghi dữ liệu có thể được "redistribute and/or modify ... under the terms of the Arphic Public License". Các điều khoản quyết định của APL (đã đọc nguyên văn):

- Mục 1: "You may copy and distribute verbatim copies of this Font in any medium, without restriction, provided that you retain this license file (ARPHICPL.TXT) unaltered in all copies."
- Mục 2: được sửa đổi và phân phối bản sửa đổi, với điều kiện (a) chèn thông báo nổi bật trong mỗi tệp đã sửa về việc sửa thế nào, khi nào; (b) bản sửa đổi phải được "Freely Available as a whole" cho mọi bên thứ ba theo chính giấy phép này.
- Mục 2 cuối: phần tách biệt, không dẫn xuất từ Font, thì giấy phép không áp dụng; "mere aggregation" không kéo tác phẩm khác vào phạm vi giấy phép.

Kết luận: **phân phối lại dữ liệu nét trong repo và ứng dụng là được phép, miễn phí, có điều kiện**:

1. Giữ `ARPHICPL.TXT` nguyên vẹn đi kèm dữ liệu (đã có trong `content/zh/strokes/`, cùng `LICENSE.md` ghi công).
2. Dữ liệu ở đây đã được chuyển định dạng và chọn tập con, tức là bản sửa đổi: mỗi tệp có trường `notice` nêu thay đổi; `LICENSE.md` ghi ngày và nội dung thay đổi.
3. Có yếu tố share-alike: dữ liệu nét (kể cả bản sửa) phải để tự do tải về theo APL. Quyết định D8 "giữ toàn bộ bản quyền" **không áp dụng** cho thư mục `content/zh/strokes/`. Nếu Jiayou sửa/vẽ thêm nét từ dữ liệu này, phải công bố theo APL.
4. Mã chấm nét và nội dung Jiayou là tác phẩm riêng, không dẫn xuất từ Font; chỉ đặt cạnh dữ liệu nên không bị kéo vào APL (mục 2, "mere aggregation"). Không nhúng dữ liệu nét vào tệp nội dung của Jiayou khác.
5. Ứng dụng nên hiển thị ghi công (Make Me a Hanzi, Arphic) ở trang nguồn và quyền.

Giới hạn xác minh: đây là đọc văn bản giấy phép, không phải tư vấn pháp lý. APL viết cho "Font"; dữ liệu nét là hình dẫn xuất từ phông, và việc README cho phép phân phối lại theo APL là căn cứ chính. Nên để chủ dự án hoặc người có chuyên môn pháp lý duyệt trước khi công bố rộng.

## Hệ quả

- 259 chữ, khoảng 632 KB JSON (chưa nén), tải theo từng chữ (`<mã-hex>.json`) để không tải toàn bộ.
- Dữ liệu cố định phiên bản 2.0.1; script `scripts/fetch-strokes.mjs` tạo lại được, ghi `integrity` của gói vào `index.json`. Kiểm tra bằng plug-in `phase2-check-strokes.ts`: mọi chữ HSK 1 phải ở `chars` hoặc `missing`.
- Một số chữ có thể sai nét/thứ tự so với chuẩn dạy học; cần giáo viên duyệt trước khi gắn nhãn đã duyệt.

## Rollback

Xóa `content/zh/strokes/` và tắt thẻ viết (luyện viết quay về chữ mẫu tĩnh bằng phông OFL, không chấm nét). Không có dữ liệu người dùng phụ thuộc vào thư mục này.
