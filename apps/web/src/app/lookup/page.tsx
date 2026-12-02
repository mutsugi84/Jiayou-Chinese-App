import Link from "next/link";
import { CatalogLearner } from "@/modules/phase1/catalog-learner";

export default function Page() {
  return <><CatalogLearner view="lookup" /><p className="study-extra"><Link prefetch={false} href="/tra-tu">Tra từ HSK 1</Link></p></>;
}
