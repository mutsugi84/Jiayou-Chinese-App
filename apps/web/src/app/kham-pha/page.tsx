import Link from "next/link";
const activities = [
  ["/tra-tu", "Tra từ HSK 1"], ["/bo-the", "Bộ thẻ"], ["/on-tap", "Ôn từ vựng"], ["/doc", "Bài đọc"],
  ["/viet", "Luyện viết"], ["/go-pinyin", "Luyện gõ pinyin"], ["/bo-thu", "Bộ thủ và họ chữ"],
  ["/ngu-phap", "Ngữ pháp"], ["/phat-am", "Phát âm"], ["/hsk23", "HSK 2–3 bản xem trước"], ["/thi", "Trung tâm thi mô phỏng"], ["/thu-vien", "Thư viện PDF"], ["/che-do-nhi", "Chế độ Nhí (khung, tắt)"],
];
export default function Page() {
  return <section className="card"><h1>Khám phá</h1><nav aria-label="Hoạt động học"><ul>
    {activities.map(([path, label]) => <li key={path}><Link prefetch={false} href={path}>{label}</Link></li>)}
  </ul></nav></section>;
}
