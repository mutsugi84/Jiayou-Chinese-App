import { NavIcon, NavShell } from "@jiayou/ui/experience";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeLink } from "@/ui/home-link";
import { OfflineNotice } from "@/ui/offline-notice";
import { Preferences } from "@/ui/preferences";
import copy from "@/i18n/vi.json";
import "@jiayou/ui/phase1-tokens";
import "./styles.css";
import "@jiayou/ui/experience-tokens";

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
          <NavShell>
            <Link prefetch={false} href="/"><NavIcon name="home"/>Trang chủ</Link>
            <Link prefetch={false} href="/lesson?map=1"><NavIcon name="learn"/>Học</Link>
            <Link prefetch={false} href="/review"><NavIcon name="review"/>Ôn</Link>
            <Link prefetch={false} href="/nghe"><NavIcon name="explore"/>{copy.navigation.listening}</Link>
            <Link prefetch={false} href="/kham-pha"><NavIcon name="explore"/>Khám phá</Link>
            <Link prefetch={false} href="/tai-khoan"><NavIcon name="account"/>Tôi</Link>
          </NavShell>
          <Preferences />
        </header>
        <OfflineNotice />
        <main id="main" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
