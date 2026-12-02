import type { Metadata } from "next";
export const metadata: Metadata = { title: "Form chung HSK 7–9" };
export default function Page() {
  const sections = [
    ["Nghe", "Nghe bài chuyên môn và nối dữ liệu."],
    ["Đọc", "Tóm tắt luận điểm từ văn bản dài."],
    ["Viết", "Viết lập luận có bằng chứng."],
    ["Dịch", "Dịch giữ nghĩa, giọng và thuật ngữ."],
    ["Nói", "Trình bày và bảo vệ quan điểm."],
  ];
  return <section className="card"><p className="status-chip">Luyện tập mô phỏng, không phải đề thi chính thức</p><h1>Form chung 5 phần</h1>
    <ol>{sections.map(([title, description]) => <li key={title}><strong>{title}</strong> · {description}</li>)}</ol>
  </section>;
}
