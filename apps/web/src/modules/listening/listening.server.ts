import packData from "../../../../../content/zh/phase3/listening-hsk1.json";
import { listeningPackSchema, type ListeningPack } from "@jiayou/content-schema/listening";

export const listeningPack: ListeningPack = listeningPackSchema.parse(packData);
