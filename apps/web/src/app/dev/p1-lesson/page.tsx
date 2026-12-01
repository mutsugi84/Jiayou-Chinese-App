import { notFound } from "next/navigation";
import { PersonLesson } from "@/modules/phase1/person-lesson";

export const dynamic = "force-dynamic";

export default function DraftLessonPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <PersonLesson />;
}
