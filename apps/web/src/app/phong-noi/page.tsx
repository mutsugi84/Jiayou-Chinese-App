import type { Metadata } from "next";
import { AiRoomPage } from "@/modules/speaking/ai-room-page";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.aiRoom.title };

export default function Page() {
  return <AiRoomPage />;
}