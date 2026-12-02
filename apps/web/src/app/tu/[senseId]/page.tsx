import { WordCard } from "@/modules/vocab/word-card";
import { getSense, senses } from "@/modules/vocab/catalog.server";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ senseId: string }>;
}

export async function generateStaticParams() {
  return senses.map((sense: { senseId: string }) => ({ senseId: sense.senseId }));
}

export default async function Page({ params }: Props) {
  const { senseId } = await params;
  const sense = getSense(senseId);
  if (!sense) notFound();
  return <WordCard senseId={senseId} allSenses={senses} />;
}