"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function HomeLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Link prefetch={false} href="/#hom-nay" className={className} onNavigate={(event) => {
      if (location.pathname !== "/" && location.pathname !== "/today") return;
      event.preventDefault();
      location.hash = "hom-nay";
    }}>
      {children}
    </Link>
  );
}
