import type { Metadata } from "next";
import { JournalPage } from "@/modules/speaking/journal-page";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.journal.title };

export default function Page() {
  return <JournalPage />;
}