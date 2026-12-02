import Link from "next/link";
const activities = [
  ["/tra-tu", "Tra từ HSK 1"], ["/bo-the", "Bộ thẻ"], ["/on-tap", "Ôn từ vựng"], ["/doc", "Bài đọc"],
  ["/viet", "Luyện viết"], ["/go-pinyin", "Luyện gõ pinyin"], ["/bo-thu", "Bộ thủ và họ chữ"],
  ["/ngu-phap", "Ngữ pháp"], ["/phat-am", "Phát âm"], ["/nghe", "Nghe"], ["/shadowing", "Shadowing"], ["/phong-noi", "Phòng nói AI"], ["/gia-su", "Gia sư nguồn"], ["/tai-nguyen", "Tài nguyên"], ["/hsk23", "HSK 2–3 bản xem trước"], ["/hsk46", "HSK 4–6 bản xem trước"], ["/track-nganh", "Track du học/công việc"], ["/viet-hoc-cao", "Viết theo tình huống"], ["/dich", "Dịch có bối cảnh"], ["/van-hoa-hoc", "Một phút văn hóa"], ["/hsk79", "HSK 7–9 outcome"], ["/thi-chung", "Form chung 5 phần"], ["/quan-tri-noi-dung", "Quản trị nội dung"], ["/thi", "Trung tâm thi mô phỏng"], ["/thu-vien", "Thư viện PDF"], ["/che-do-nhi", "Chế độ Nhí (khung, tắt)"], ["/cong-dong", "Cộng đồng khung (tắt)"],
];
export default function Page() {
  return <section className="card"><h1>Khám phá</h1><nav aria-label="Hoạt động học"><ul>
    {activities.map(([path, label]) => <li key={path}><Link prefetch={false} href={path}>{label}</Link></li>)}
  </ul></nav></section>;
}
