import packData from "../../../../../content/zh/phase3/speaking-hsk1.json";
import { speakingPackSchema, type SpeakingPack } from "@jiayou/content-schema/speaking";

export const speakingPack: SpeakingPack = speakingPackSchema.parse(packData);