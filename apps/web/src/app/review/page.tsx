import Link from "next/link";
import { CatalogLearner } from "@/modules/phase1/catalog-learner";

export default function Page() {
  return <><CatalogLearner view="review" /><p className="study-extra"><Link prefetch={false} href="/on-tap">Ôn từ vựng</Link> · <Link prefetch={false} href="/bo-the">Bộ thẻ</Link></p></>;
}
