import Link from "next/link";
import index from "../../../../../content/zh/strokes/index.json";

export default function Page() {
  return <section className="card"><h1>Luyện viết chữ Hán</h1><p>Chọn chữ để xem nét mẫu và luyện viết.</p>
    <p><Link prefetch={false} href="/thu-vien">Phiếu luyện viết PDF</Link></p>
    <ul className="letter-grid">{index.chars.map((char) => <li key={char}><Link prefetch={false} href={"/viet/" + char} lang="zh-Hans">{char}</Link></li>)}</ul>
  </section>;
}
