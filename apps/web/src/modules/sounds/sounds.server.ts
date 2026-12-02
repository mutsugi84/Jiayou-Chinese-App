import "server-only";
import { soundsSchema } from "../../../../../packages/content-schema/src/phase2-sounds.ts";
import raw from "../../../../../content/zh/phase2/sounds.json";

// Nhập JSON tĩnh để bộ đóng gói đưa dữ liệu vào bản build (không đọc đĩa lúc chạy).
export const sounds = soundsSchema.parse(raw);
