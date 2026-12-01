import { notFound } from "next/navigation";
import { Button } from "@jiayou/ui/button";
import copy from "@/i18n/vi.json";

export const dynamic = "force-dynamic";

export default function UiCatalog() {
  if (process.env.NODE_ENV === "production" && process.env.JIAYOU_ENABLE_UI_CATALOG !== "1") notFound();
  return <section className="account">
    <h1>{copy.uiCatalog.title}</h1>
    <div className="card">
      <h2>{copy.uiCatalog.controlsHeading}</h2>
      <div className="lesson-actions">
        <Button>{copy.uiCatalog.primaryButton}</Button>
        <Button className="secondary">{copy.uiCatalog.secondaryButton}</Button>
        <Button disabled>{copy.uiCatalog.busyButton}</Button>
      </div>
      <label className="field">{copy.uiCatalog.sampleLabel}
        <textarea lang="zh-Hans" defaultValue={copy.uiCatalog.sampleSentence} />
      </label>
      <p className="sample"><span lang="zh-Hans">加油</span> · {copy.uiCatalog.statusLabel}</p>
    </div>
  </section>;
}
