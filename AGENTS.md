# Jiayou Chinese

Đặc tả chính là [Jiayou-Chinese-Master-Prompt.md](Jiayou-Chinese-Master-Prompt.md) bản Final 2.0 ngày 01/12/2026 tại gốc (thay v3.0). Bản [trong docs](docs/Jiayou-Chinese-Master-Prompt.md) được đồng bộ từ bản gốc. Đọc mục 0, §13 và phần liên quan (xem "Context Pack" §13.2), rồi [CONTEXT](docs/CONTEXT.md), [handoff](docs/handoff.md), [decision log](docs/decision-log.md) và thẻ việc trong [tasks](docs/tasks/). Áp dụng làn A–F theo §13.1 và Definition of Done theo §13.9. Dùng [PROJECT_MAP](docs/PROJECT_MAP.md), [rules](docs/rules/), [ledger](docs/ledger.md) và [OPEN_QUESTIONS](docs/OPEN_QUESTIONS.md) để tra cứu hiện trạng, bằng chứng và các điểm cần duyệt.

Node 22, pnpm, Next.js/TypeScript strict, Supabase local; xem [README](README.md). Chạy `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build` ở workspace. Dùng `main` ← `dev` ← `feat/<task-id>-<tên>`; mỗi task có allowed paths, Conventional Commit và handoff. Lưu bằng chứng theo môi trường. Nội dung nháp, giả lập và thiết bị thật phải ghi đúng nhãn.

Giữ thay đổi người dùng và migration cũ. Chỉ thao tác trong Jiayou. Không ghi secret, không đọc repo cũ, không bật billing, không ghi số liệu chuẩn chưa xác minh vào runtime. Nội dung công khai cần xác minh nguồn/quyền và review người thật.

Jiayou dùng tài khoản và repo GitHub mới của chủ dự án, project Supabase mới và project Vercel mới dành riêng cho Jiayou. Xác minh đúng tài khoản và đích trước push, migration hoặc deploy. Chỉ dùng dữ liệu, cấu hình và thông tin xác thực của Jiayou. G1 local chạy với Supabase Docker riêng của Jiayou.

Phạm vi G1 đã chốt theo mục 14.4 và [decision log](docs/decision-log.md). Theo dõi việc thực thi trong [G1-STATE](docs/G1-STATE.md), các quy tắc trong [docs/rules](docs/rules/) và nghiệm thu của chủ dự án trong [FINAL-HUMAN-TODO](FINAL-HUMAN-TODO.md).
