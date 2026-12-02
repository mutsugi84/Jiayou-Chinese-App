import type { Metadata } from "next";
import { TutorPage } from "@/modules/tutor/tutor-page";

export const metadata: Metadata = { title: "Gia sư học" };

export default function Page() {
  return <TutorPage />;
}
