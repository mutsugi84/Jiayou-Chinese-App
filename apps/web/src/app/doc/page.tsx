import Link from "next/link";
import data from "../../../../../content/zh/phase2/reading-hsk1.json";

export default function Page() {
  return <section className="card"><h1>Đọc HSK 1</h1><p>Thử nghiệm</p><ul>{data.passages.map((item) =>
    <li key={item.id}><Link prefetch={false} href={"/doc/" + item.id}>{item.title.vietnamese} · {item.topic}</Link></li>)}</ul></section>;
}
