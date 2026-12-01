import { StudyToday } from "./study-today";
import { FirstLook } from "./first-look";
import { catalog } from "../phase1/catalog";
import Link from "next/link";
import copy from "@/i18n/vi.json";
import { HomeGreeting } from "./home-greeting";
import { HomeSearch } from "./home-search";
import { LevelGrid } from "./level-grid";
import { supabaseServer } from "@/platform/supabase";

export async function Home() {
  const text = copy.home;
  const client = await supabaseServer();
  const user = client && (await client.auth.getUser()).data.user;
  const profile = client && user
    ? (await client.from("profiles").select("display_name,address_style").eq("user_id", user.id).maybeSingle()).data
    : null;

  if (!user) {
    const demo = catalog.lessons.find(({ id }) => id === "greet")!.questions.find(({ prompt }) => prompt === "你好 nghĩa là gì?")!;
    return <section className="guest-home" aria-labelledby="home-title">
      <div className="guest-copy">
        <h1 id="home-title">Học tiếng Trung từ chữ đầu tiên.</h1>
        <p>Thử một câu HSK 1 ngay.</p>
      </div>
      <FirstLook prompt={demo.prompt} options={demo.choices.map(({ text }) => text)} answer={demo.choices.find(({ id }) => id === demo.answerId)!.text}/>
      <div className="guest-actions">
        <Link prefetch={false} className="primary-cta" href="/lesson" aria-label="Học thử 1 phút">Học thử 1 phút</Link>
        <Link prefetch={false} href="/tai-khoan">Đăng nhập</Link>
      </div>
      <HomeSearch/>
      <section className="how-it-works" aria-labelledby="how-heading">
        <h2 id="how-heading">{copy.today.stepsHeading}</h2>
        <ol>{copy.today.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
      <LevelGrid/>
      <p className="home-source">Miễn phí, không paywall · Nội dung Thử nghiệm · <Link prefetch={false} href="/nguon">{copy.today.sourcesLink}</Link></p>
    </section>;
  }
  return (
    <section className="home" aria-labelledby="home-title">
      <p className="eyebrow">{text.eyebrow}</p>
      <HomeGreeting headingId="home-title" displayName={profile?.display_name} addressStyle={profile?.address_style} />
      <p>{text.description}</p>
      <StudyToday />
      <nav className="home-actions" aria-label={text.eyebrow}>
        <Link prefetch={false} className="home-action home-action-primary" href="/lesson">
          <strong>{text.continueLabel}</strong>
          <span>{text.continueDescription}</span>
        </Link>
        <Link prefetch={false} className="home-action" href="/review">
          <strong>{text.reviewLabel}</strong>
          <span>{text.reviewDescription}</span>
        </Link>
      </nav>
      <HomeSearch/>
      <LevelGrid/>
      <p className="home-source">{copy.phase1.experimental} · <Link prefetch={false} href="/nguon">{copy.today.sourcesLink}</Link></p>
    </section>
  );
}
