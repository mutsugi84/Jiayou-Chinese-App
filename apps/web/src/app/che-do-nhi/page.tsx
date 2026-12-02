import type { Metadata } from "next";
import { KidsPage } from "@/modules/kids/kids-page";
import { kidsModeEnabled } from "@jiayou/core/kids-mode";

export const metadata: Metadata = { title: "Chế độ Nhí" };

export default function Page() {
  const enabled = kidsModeEnabled({
    JIAYOU_KIDS_MODE: process.env.JIAYOU_KIDS_MODE,
    JIAYOU_KIDS_LEGAL_APPROVED: process.env.JIAYOU_KIDS_LEGAL_APPROVED,
  });
  return <KidsPage enabled={enabled} />;
}
