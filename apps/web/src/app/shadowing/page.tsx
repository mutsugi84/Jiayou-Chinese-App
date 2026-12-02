import type { Metadata } from "next";
import { ShadowingPage } from "@/modules/speaking/shadowing-page";
import { speakingPack } from "@/modules/speaking/speaking.server";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.speaking.shadowing };

export default function Page() {
  return <ShadowingPage pack={speakingPack} />;
}