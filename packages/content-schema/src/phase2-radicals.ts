import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);

const exampleChar = z.object({
  char: text,
  pinyin: text,
  meaningVi: text,
}).strict();

export const radicalSchema = z.object({
  id,
  glyph: text,
  variants: z.array(text),
  pinyin: text,
  nameVi: text,
  hanVietName: text.optional(),
  meaningVi: text,
  strokeCount: z.number().int().min(1).max(12),
  mnemonicVi: text,
  exampleChars: z.array(exampleChar),
  noteVi: text.optional(),
}).strict();

export const familyMemberSchema = z.object({
  char: text,
  pinyin: text,
  semanticRadical: text,
  meaningVi: text,
  noteVi: text,
}).strict();

export const familySchema = z.object({
  id,
  phonetic: text,
  phoneticPinyin: text,
  members: z.array(familyMemberSchema).min(2),
  explanationVi: text,
}).strict();

export const radicalsSchema = z.object({
  version: z.literal(1),
  radicals: z.array(radicalSchema),
  families: z.array(familySchema),
}).strict();

export type Radical = z.infer<typeof radicalSchema>;
export type RadicalFamily = z.infer<typeof familySchema>;
export type RadicalsData = z.infer<typeof radicalsSchema>;
