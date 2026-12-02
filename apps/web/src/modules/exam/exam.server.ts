import data from "../../../../../content/zh/phase4/exam-hsk1.json";
import { examPackSchema, type ExamPack } from "@jiayou/content-schema/exam";

export const examPack: ExamPack = examPackSchema.parse(data);
