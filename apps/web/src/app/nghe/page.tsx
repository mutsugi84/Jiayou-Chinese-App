import type { Metadata } from "next";
import { ListeningPage } from "@/modules/listening/listening-page";
import { listeningPack } from "@/modules/listening/listening.server";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.listening.title };

export default function Page() {
  return <ListeningPage pack={listeningPack} />;
}
