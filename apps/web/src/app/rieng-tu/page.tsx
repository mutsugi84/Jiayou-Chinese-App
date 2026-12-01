import Link from "next/link";
import copy from "@/i18n/vi.json";

export default function PrivacyPage() {
  const privacy = copy.phase1.privacy;
  return <article className="card">
    <h1>{privacy.title}</h1>
    {privacy.notes.map((note) => <p key={note}>{note}</p>)}
    <Link href="/tai-khoan">{copy.navigation.account}</Link>
  </article>;
}
