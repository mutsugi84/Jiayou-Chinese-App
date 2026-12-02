import type { Metadata } from "next";
import { ResourceHubPage } from "@/modules/resource-hub/resource-hub-page";
import { resourceHub } from "@/modules/resource-hub/resource-hub.server";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.resourceHub.title };

export default function Page() {
  return <ResourceHubPage hub={resourceHub} />;
}
