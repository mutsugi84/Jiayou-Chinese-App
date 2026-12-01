import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeLink } from "@/ui/home-link";
import copy from "@/i18n/vi.json";
import "@jiayou/ui/tokens";
import "./styles.css";

export const metadata: Metadata = {
  title: "Jiayou Chinese",
  description: "Học tiếng Trung qua những tình huống quen thuộc.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <a className="skip" href="#main">{copy.navigation.skip}</a>
        <header className="top">
          <HomeLink className="brand"><span lang="zh-Hans">加油</span> Jiayou Chinese</HomeLink>
          <nav aria-label={copy.navigation.main}>
            <HomeLink>{copy.navigation.today}</HomeLink>
            <Link href="/progress">{copy.navigation.progress}</Link>
            <Link href="/tai-khoan">{copy.navigation.account}</Link>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
