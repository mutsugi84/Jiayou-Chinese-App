import { notFound } from "next/navigation";
import { Button } from "@jiayou/ui/button";

export const dynamic = "force-dynamic";

export default function UiCatalog() {
  if (process.env.NODE_ENV === "production" && process.env.JIAYOU_ENABLE_UI_CATALOG !== "1") notFound();
  return <section className="account">
    <h1>Thành phần giao diện</h1>
    <div className="card">
      <h2>Nút và trường nhập</h2>
      <div className="lesson-actions">
        <Button>Nút chính</Button>
        <Button className="secondary">Nút phụ</Button>
        <Button disabled>Đang xử lý</Button>
      </div>
      <label className="field">Câu mẫu<textarea lang="zh-Hans" defaultValue="请给我一碗面。" /></label>
      <p className="sample"><span lang="zh-Hans">加油</span> · Trạng thái trong bài</p>
    </div>
  </section>;
}
