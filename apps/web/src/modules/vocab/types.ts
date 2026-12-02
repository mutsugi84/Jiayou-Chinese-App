import type { LexemeSense } from "@jiayou/content-schema/phase2-content";

export type SenseImage = { file: string; alt: string; width: number; height: number; source: string; license: string };

/** Mục từ gửi cho giao diện: dữ liệu nội dung + ảnh minh họa (nếu có). */
export type Sense = Omit<LexemeSense, "images"> & { image?: SenseImage };

/** Bản rút gọn để duyệt, tìm kiếm và tách từ trong câu mà không phải tải toàn bộ dữ liệu. */
export type IndexEntry = {
  senseId: string;
  headword: string;
  pinyin: string;
  meaning: string;
  hanViet?: string;
  topics: string[];
  level: string;
  hasImage: boolean;
  status: LexemeSense["status"];
};

/** Mục từ do người học tự thêm (thẻ cá nhân). */
export type CustomSense = {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  example?: string;
  note?: string;
  createdAt: string;
};

export const customIdPattern = /^custom-[a-f0-9]{12}$/;
