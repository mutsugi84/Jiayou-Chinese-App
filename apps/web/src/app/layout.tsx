import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeLink } from "@/ui/home-link";
import { OfflineNotice } from "@/ui/offline-notice";
import { Preferences } from "@/ui/preferences";
import copy from "@/i18n/vi.json";
import "@jiayou/ui/phase1-tokens";
import "./styles.css";

export const metadata: Metadata = {
  title: copy.metadata.title,
  description: copy.metadata.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={copy.locale} data-theme="light" data-text-scale="100">
      <body>
        <a className="skip" href="#main">{copy.navigation.skip}</a>
        <header className="top">
          <HomeLink className="brand"><span lang="zh-Hans">加油</span> Jiayou Chinese</HomeLink>
          <nav aria-label={copy.navigation.main}>
            <HomeLink>{copy.navigation.today}</HomeLink>
            <Link prefetch={false} href="/progress">{copy.navigation.progress}</Link>
            <Link prefetch={false} href="/tai-khoan">{copy.navigation.account}</Link>
            <Link prefetch={false} href="/cai-dat">{copy.phase1.settings}</Link>
          </nav>
          <Preferences />
        </header>
        <OfflineNotice />
        <main id="main" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
