import type { Metadata } from "next";
import { Hsk23Page } from "@/modules/hsk23/hsk23-page";
import { hsk23Packs } from "@/modules/hsk23/hsk23.server";

export const metadata: Metadata = { title: "HSK 2–3 · Bản xem trước" };

export default function Page() {
  return <Hsk23Page packs={hsk23Packs} />;
}
