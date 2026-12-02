import { notFound } from "next/navigation";
import { Writing } from "@/modules/writing/writing";

export default async function Page({ params }: { params: Promise<{ char: string }> }) {
  const { char } = await params;
  if (!/^\p{Script=Han}$/u.test(char)) notFound();
  return <Writing key={char} char={char}/>;
}
