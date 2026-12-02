import { notFound } from "next/navigation";
import { Passage } from "@/modules/reading/passage";
import { readingSchema } from "@jiayou/content-schema/phase2-reading";
import data from "../../../../../../content/zh/phase2/reading-hsk1.json";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = readingSchema.parse(data).passages.find((entry) => entry.id === id);
  if (!item) notFound();
  return <Passage item={item}/>;
}
