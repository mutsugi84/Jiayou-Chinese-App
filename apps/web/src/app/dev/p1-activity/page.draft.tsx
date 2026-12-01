import { PersonActivity } from "@/modules/phase1/person-activity";

export default async function DraftActivityPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  return <PersonActivity review={view === "review"} />;
}
