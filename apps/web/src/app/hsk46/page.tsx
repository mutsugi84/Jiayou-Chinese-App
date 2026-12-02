import type { Metadata } from "next";
import { hsk46 } from "@/modules/phase6/hsk46.server";
export const metadata: Metadata = { title: "HSK 4–6 · Bản xem trước" };
export default function Page() {
  return <section className="card"><p className="status-chip">Bản xem trước</p><h1>HSK 4–6</h1>
    {hsk46.levels.map((item) => <article key={item.level}><h2>{item.level}</h2><p>Chủ đề: {item.topics.join(" · ")}</p>
      <h3>Từ vựng</h3><ul>{item.vocabulary.map((word) => <li key={word.hanzi} lang="zh-Hans">{word.hanzi} · {word.pinyin} · {word.meaning}</li>)}</ul>
      <h3>Đọc</h3><p>{item.reading}</p><h3>Nghe</h3><p>{item.listening}</p>
    </article>)}
  </section>;
}
