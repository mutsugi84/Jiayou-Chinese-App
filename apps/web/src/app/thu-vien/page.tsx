import { Worksheet } from "@/modules/writing/worksheet";

export default async function Page({ searchParams }: { searchParams: Promise<{ chu?: string }> }) {
  const { chu } = await searchParams;
  return <Worksheet initial={typeof chu === "string" ? chu.slice(0, 24) : "人我你好"}/>;
}
