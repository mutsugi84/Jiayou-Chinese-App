import type { Metadata } from "next";
import { ExamPage } from "@/modules/exam/exam-page";
import { examPack } from "@/modules/exam/exam.server";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.exam.title };

export default function Page() {
  return <ExamPage pack={examPack} />;
}
