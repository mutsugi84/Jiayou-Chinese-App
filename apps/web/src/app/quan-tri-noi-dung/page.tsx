import type { Metadata } from "next";
export const metadata: Metadata = { title: "Quản trị nội dung" };
export default function Page() {
  return <section className="card"><h1>Quản trị revision</h1>
    <p>Luồng này khóa publish khi validator, rights hoặc review không đạt.</p>
    <ol><li>Import khô</li><li>Diff + preview learner</li><li>Review queue</li><li>Approve theo scope</li><li>Publish revision</li><li>Rollback và audit log</li></ol>
    <p role="status">Giao diện preview; không thực thi publish server trong phiên này.</p>
  </section>;
}
