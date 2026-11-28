# Jiayou Chinese

Đặc tả duy nhất là `Jiayou-Chinese-Master-Prompt-SDLC.md` bản 1.0 ngày 28/11/2026. Đọc theo thứ tự [PROJECT_MAP](docs/PROJECT_MAP.md) → thẻ việc trong [tasks](docs/tasks/) → [rules](docs/rules/). Dùng [ledger](docs/ledger.md) để nối yêu cầu, kiểm thử, bằng chứng và blocker. Chủ dự án duyệt palette và baseline Phase 1–3 theo [OPEN_QUESTIONS](docs/OPEN_QUESTIONS.md).

Node 22, pnpm, Next.js/TypeScript strict, Supabase local; xem [README](README.md). Chạy `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build` ở workspace. Dùng `main` ← `dev` ← `feat/<task-id>-<tên>`; mỗi task có allowed paths, Conventional Commit và handoff. Lưu bằng chứng theo môi trường. Nội dung nháp, giả lập và thiết bị thật phải ghi đúng nhãn.

Giữ thay đổi người dùng và migration cũ. Chỉ thao tác trong Jiayou. Không ghi secret, không đọc repo cũ, không bật billing, không ghi số liệu chuẩn chưa xác minh vào runtime. Nội dung công khai cần xác minh nguồn/quyền và review người thật.
