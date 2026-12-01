import copy from "@/i18n/vi.json";
import { Preferences } from "@/ui/preferences";
import Link from "next/link";
import { AnalyticsPreference } from "@/modules/phase1/analytics-preference";

export default function SettingsPage() {
  return <section className="card">
    <h1>{copy.phase1.settings}</h1>
    <Preferences />
    <AnalyticsPreference />
    <Link href="/tai-khoan#profile">{copy.account.goalLabel}</Link>
    <Link href="/rieng-tu">{copy.phase1.privacy.title}</Link>
  </section>;
}
