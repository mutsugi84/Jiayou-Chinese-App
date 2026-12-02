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
    return (
      <section className="jiayou-landing" aria-labelledby="home-title">
        <div className="landing-hero">
          <div className="landing-copy">
            <p className="landing-kicker"><span>加油</span> Học có lộ trình, tiến bộ rõ ràng</p>
            <h1 id="home-title">Tiếng Trung bắt đầu dễ dàng hơn.</h1>
            <p className="landing-description">Từ Pinyin, Hán tự đến hội thoại — học ngắn từng bước, ôn lại đúng lúc và luôn biết phần tiếp theo.</p>
            <div className="landing-actions">
              <Link prefetch={false} className="landing-primary" href="/lesson" aria-label="Học thử 1 phút">Học thử 1 phút</Link>
              <Link prefetch={false} className="landing-secondary" href="/tai-khoan">Đăng nhập</Link>
            </div>
            <div className="landing-trust">
              <span>Miễn phí</span>
              <span>Không cần tài khoản để thử</span>
              <span>Nội dung Thử nghiệm</span>
            </div>
          </div>
          <div className="landing-demo">
            <p className="demo-kicker">Thử một câu ngay</p>
            <FirstLook prompt={demo.prompt} options={demo.choices.map(({ text }) => text)} answer={demo.choices.find(({ id }) => id === demo.answerId)!.text}/>
          </div>
        </div>

        <div className="landing-tools">
          <HomeSearch/>
          <Link prefetch={false} className="landing-tool-card" href="/review">
            <span className="tool-icon" aria-hidden="true">↻</span>
            <span><strong>Ôn nhanh</strong><small>Mở thẻ đến hạn hoặc bộ ôn hiện có</small></span>
          </Link>
        </div>

        <LevelGrid/>

        <section className="landing-how" aria-labelledby="how-heading">
          <p className="landing-section-kicker">Cách học</p>
          <h2 id="how-heading">{copy.today.stepsHeading}</h2>
          <ol>{copy.today.steps.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
        </section>
        <p className="home-source">Nội dung HSK2–9 chỉ là bản xem trước cho tới khi có nguồn đã xác minh · <Link prefetch={false} href="/nguon">{copy.today.sourcesLink}</Link></p>
      </section>
    );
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
