import type { Metadata } from "next";
import { RetellPage } from "@/modules/speaking/retell-page";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.retell.title };

export default function Page() {
  return <RetellPage />;
}