import Link from "next/link";
import copy from "@/i18n/vi.json";
import { HomeGreeting } from "./home-greeting";
import { supabaseServer } from "@/platform/supabase";

export async function Home() {
  const text = copy.home;
  const client = await supabaseServer();
  const user = client && (await client.auth.getUser()).data.user;
  const profile = client && user
    ? (await client.from("profiles").select("display_name,address_style").eq("user_id", user.id).maybeSingle()).data
    : null;

  return (
    <section className="home" aria-labelledby="home-title">
      <p className="eyebrow">{text.eyebrow}</p>
      <HomeGreeting headingId="home-title" displayName={profile?.display_name} addressStyle={profile?.address_style} />
      <p>{text.description}</p>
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
      <Link prefetch={false} href="/lookup">{copy.lookup.heading}</Link>
      <p className="home-source">{copy.phase1.experimental}</p>
    </section>
  );
}
