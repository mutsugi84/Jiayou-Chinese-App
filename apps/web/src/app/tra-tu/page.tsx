import Link from "next/link";
import { vocabIndex } from "@/modules/vocab/catalog.server";
import { searchIndex } from "@/modules/vocab/search";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 80).trim() : "";
  const results = searchIndex(vocabIndex, query);
  return <section className="card"><h1>Tra từ HSK 1</h1>
    <form action="/tra-tu"><label>Chữ Hán, pinyin hoặc nghĩa <input name="q" maxLength={80} defaultValue={query}/></label> <button>Tìm</button></form>
    {query && !results.length && <p>Chưa tìm thấy từ phù hợp.</p>}
    <ul>{results.map(({ entry }) => <li key={entry.senseId}><Link prefetch={false} href={"/tu/" + entry.senseId}>
      <span lang="zh-Hans">{entry.headword}</span> · {entry.pinyin} · {entry.meaning}</Link></li>)}</ul>
  </section>;
}
