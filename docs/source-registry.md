# Source Registry

Đối chiếu 28/11/2026. «Trang mở được» chỉ xác nhận phạm vi ghi ở cột kiểm chứng. Với tài liệu ngoài, quyền hiện tại là tham khảo qua link; mọi bản sao, âm thanh và đề cần bằng chứng quyền trước khi nhập hoặc phát hành. Các trường chưa có như checksum, ngày và revision được giữ ở trạng thái chờ xác minh.

| ID | Nhà phát hành / phiên bản | Nguồn | Kiểm chứng và việc tiếp |
|---|---|---|---|
| gf0025_2021 | Bộ Giáo dục Trung Quốc · GF 0025–2021 | [Thông báo](https://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202103/t20210329_523304.html) | Trang trả vòng lặp redirect. Kiểm lại PDF, ngày hiệu lực và quy tắc đếm. |
| hsk_3_0_1_6 | CTI · HSK 3.0 | [Catalog](https://www.chinesetest.cn/HSK) | Xác nhận trang liên kết syllabus và đề mẫu. Chờ lưu bản, kiểm checksum, mốc đề cương/thí điểm/rollout riêng và format từng điểm thi. |
| hsk_3_0_speaking_3_6 | CTI · Speaking 3–6 theo đặc tả | [Speaking](https://www.chinesetest.cn/HSKK?lang=en) | Chờ kiểm bản và điều kiện đăng ký ghép. |
| hsk_7_9 | CTI · form chung 7–9 | [Cấu trúc](https://www.chinesetest.cn/HSK/7-9) | Xác nhận 91 mục theo CTI, 5 phần. Chờ đề mẫu, quy tắc chấm và quyền. |
| hsk_legacy_2_0 / hskk_legacy | CTI · legacy | [CTI](https://www.chinesetest.cn/HSK) | Chờ tài liệu lưu trữ đúng version và format. |
| tocfl_pending | SC-TOP · band/version chờ chốt | [Catalog](https://tocfl.edu.tw/tocfl/index.php/test) | Xác nhận có danh mục kỹ năng và thi thích ứng. Chờ blueprint theo band/format. |
| jiayou_g0 | Jiayou · Gọi món rev 1 | [Fixture](../prototype/content.js) | Ví dụ nguyên bản dùng nội bộ, chưa review. Không có asset ngoài. |
| jiayou_g2 | Jiayou · Gọi món rev 2 | [Hội thoại và manifest WAV](../content/zh/goi-mon-r2.json) | Câu thoại gốc, WAV tổng hợp bằng eSpeak NG Mandarin (`cmn`) qua Emscripten 0.3.5. Bản chạy chỉ chứa WAV đầu ra. Học liệu và giọng chưa được người có chuyên môn duyệt, lưu local. |

Khi nhập nguồn bổ sung publisher, documentVersion, publishedAt, syllabusEffectiveAt, pilotDates, rolloutAt, verifiedAt, region/format, pageOrTable, checksum, rightsStatus và supersedes. Tách mục từ, nghĩa, biến thể, mới/tích lũy, nhận diện/viết tay và ngữ pháp trước khi tính mẫu số.
