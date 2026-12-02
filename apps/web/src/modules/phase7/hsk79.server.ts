import data from "../../../../../content/zh/phase7/hsk79-preview.json";
import { hsk79Schema } from "@jiayou/content-schema/hsk79";
export const hsk79Outcomes = data.map((item) => hsk79Schema.parse(item));
