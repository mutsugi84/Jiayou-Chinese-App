# Jiayou Chinese

Đặc tả chính là [Jiayou-Chinese-Master-Prompt.md](docs/Jiayou-Chinese-Master-Prompt.md) bản 3.0 ngày 30/11/2026. Khi bắt đầu, đọc mục 0 và phần liên quan, rồi [handoff](docs/handoff.md), nhật ký quyết định và thẻ việc trong [tasks](docs/tasks/).

Node 22, pnpm, Next.js/TypeScript strict, Supabase local; xem [README](README.md). Chạy `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build` ở workspace. Dùng `main` ← `dev` ← `feat/<task-id>-<tên>`; mỗi task có allowed paths, Conventional Commit và handoff. Lưu bằng chứng theo môi trường. Nội dung nháp, giả lập và thiết bị thật phải ghi đúng nhãn.

Giữ thay đổi người dùng và migration cũ. Chỉ thao tác trong Jiayou. Không ghi secret, không đọc repo cũ, không bật billing, không ghi số liệu chuẩn chưa xác minh vào runtime. Nội dung công khai cần xác minh nguồn/quyền và review người thật.
