import type { Metadata } from "next";
export const metadata: Metadata = { title: "Một phút văn hóa" };
export default function Page() {
  const options = [
    ["Công việc", "Dùng kính ngữ khi trao đổi với lãnh đạo; không mặc định mọi vùng đều dùng cùng cách."],
    ["Du học", "Hỏi lại lịch và địa điểm bằng câu ngắn; tránh suy diễn toàn vùng từ một ví dụ."],
    ["Họp trực tuyến", "Xác nhận mục đích, thời gian và người nhận trước khi gửi tài liệu."],
  ];
  return <section className="card"><p className="status-chip">Bản xem trước</p><h1>Một phút văn hóa</h1>
    {options.map(([context, advice]) => <article key={context}><h2>{context}</h2><p>{advice}</p></article>)}
  </section>;
}
