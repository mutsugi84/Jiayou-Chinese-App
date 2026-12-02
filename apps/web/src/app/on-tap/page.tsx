import { ReviewSession } from "@/modules/vocab/review-session";

export default async function Page({ searchParams }: { searchParams: Promise<{ quick?: string }> }) {
  const { quick } = await searchParams;
  return <ReviewSession limit={quick === "1" ? 5 : undefined}/>;
}
