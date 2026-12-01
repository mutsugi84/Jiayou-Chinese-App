import { CatalogLearner } from "@/modules/phase1/catalog-learner";

export default async function Page({ searchParams }: { searchParams: Promise<{ map?: string }> }) {
  const { map } = await searchParams;
  return <CatalogLearner key={map === "1" ? "map" : "lesson"} view="lesson" showMap={map === "1"} />;
}
