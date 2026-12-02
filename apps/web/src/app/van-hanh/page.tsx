import type { Metadata } from "next";

export const metadata: Metadata = { title: "Jiayou vận hành thế nào" };

export default function Page() {
  return (
    <article className="card">
      <h1>Jiayou vận hành thế nào</h1>
      <p>Miễn phí: Supabase và Vercel dùng gói miễn phí trong phạm vi hiện tại; không bật billing hoặc paywall.</p>
      <p>Hạn mức thật phụ thuộc dự án hiện tại. Khi chưa xác minh, trang không ghi số phút hoặc số người.</p>
      <h2>Chính sách</h2>
      <p>Chỉ cache app shell. Nội dung học không được tải xuống ngầm. Analytics ẩn danh mặc định tắt.</p>
      <h2>Khi có sự cố</h2>
      <p>AI hỏng, quota hết, bí mật lộ hoặc nội dung sai đều có đường xử lý trong runbook.</p>
    </article>
  );
}
