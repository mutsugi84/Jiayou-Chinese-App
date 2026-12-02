import { RadicalQuiz } from "@/modules/radicals/radical-quiz";
import { CatalogReport } from "@/modules/phase1/catalog-report";
import Link from "next/link";
import { radicals, families } from "@/modules/radicals/radicals.server";

export default function Page() {return <section className="card"><h1>Bộ thủ và họ chữ</h1><p>Thử nghiệm</p>
  {radicals.map((radical) => <details key={radical.id}><summary><span lang="zh-Hans">{radical.glyph}</span> · {radical.nameVi}</summary>
    <p>{radical.meaningVi} · {radical.pinyin} · {radical.strokeCount} nét</p><p>{radical.mnemonicVi}</p>
    <ul>{radical.exampleChars.map((entry) => <li key={entry.char}><Link prefetch={false} lang="zh-Hans" href={"/viet/" + entry.char}>{entry.char}</Link> · {entry.pinyin} · {entry.meaningVi}</li>)}</ul>
    <RadicalQuiz radical={radical} options={radicals}/><CatalogReport lessonId="radicals" cardId={radical.id}/>
  </details>)}
  <h2>Họ chữ</h2>
  {families.map((family) => <details key={family.id}><summary><span lang="zh-Hans">{family.phonetic}</span></summary>
    <ul>{family.members.map((member) => <li key={member.char}>{member.char} · {member.pinyin} · {member.meaningVi} · {member.noteVi}</li>)}</ul>
  </details>)}
</section>;}
