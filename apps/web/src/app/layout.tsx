import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeLink } from "@/ui/home-link";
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
        <a className="skip" href="#main">Đến nội dung</a>
        <header className="top">
          <HomeLink className="brand"><span lang="zh-Hans">加油</span> Jiayou Chinese</HomeLink>
          <nav aria-label="Điều hướng chính">
            <HomeLink>Hôm nay</HomeLink>
            <Link href="/tai-khoan">Tài khoản</Link>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
