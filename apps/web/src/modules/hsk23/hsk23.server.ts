import hsk2Data from "../../../../../content/zh/phase5/hsk2-preview.json";
import hsk3Data from "../../../../../content/zh/phase5/hsk3-preview.json";
import { hsk23PackSchema, type Hsk23Pack } from "@jiayou/content-schema/hsk23";

export const hsk23Packs: readonly Hsk23Pack[] = [
  hsk23PackSchema.parse(hsk2Data),
  hsk23PackSchema.parse(hsk3Data),
];
