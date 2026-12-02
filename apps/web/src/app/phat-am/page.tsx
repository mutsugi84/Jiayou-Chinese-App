import type { Metadata } from "next";
import { sounds } from "@/modules/sounds/sounds.server";
import { SoundsPage } from "@/modules/sounds/sounds-page";
import vi from "@/modules/sounds/sounds.vi.json";

export const metadata: Metadata = { title: vi.title };

export default function Page() {
  return <SoundsPage data={sounds} />;
}
