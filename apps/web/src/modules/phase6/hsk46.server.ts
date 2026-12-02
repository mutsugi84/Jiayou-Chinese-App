import data from "../../../../../content/zh/phase6/hsk4-6-preview.json";
import { hsk46Schema } from "@jiayou/content-schema/hsk46";
export const hsk46 = hsk46Schema.parse(data);
