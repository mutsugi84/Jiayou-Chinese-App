import type { Metadata } from "next";
import { BranchPage } from "@/modules/speaking/branch-page";
import { branchScenario } from "@/modules/speaking/branch.server";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.branch.title };

export default function Page() {
  return <BranchPage scenario={branchScenario} />;
}