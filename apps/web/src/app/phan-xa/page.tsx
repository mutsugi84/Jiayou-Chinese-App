import type { Metadata } from "next";
import { ReflexPage } from "@/modules/speaking/reflex-page";
import { speakingPack } from "@/modules/speaking/speaking.server";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.speaking.reflex };

export default function Page() {
  return <ReflexPage pack={speakingPack} />;
}