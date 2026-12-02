# P4 evidence · mô phỏng

## Phạm vi

P4 được đóng ở mức implementation local. Không có 5–10 người thật, thiết bị thật hay staging thật trong session này.

## Mô phỏng

- 5–10 hồ sơ người dùng được thay bằng fixture unit/Playwright; không gọi đây là người dùng thật.
- Thiết bị được thay bằng browser viewport Edge local.
- Không ghi số người, thời gian, hiệu năng hoặc kết quả thi là dữ liệu thật.

## Hằng ngày

- Form: `content/zh/phase4/exam-hsk1.json`
- State machine: `packages/core/src/exam.ts`
- Route: `/thi`
- Ra mắt: `/thi-moi`
- Vận hành: `/van-hanh`
- Runbook: `docs/runbook.md`
- Owner actions: `docs/owner-actions.md`

## Chưa xác minh

- Người thật 5–10
- Thiết bị thật
- Staging RLS/A/B
- Lighthouse Preview
- Runbook thực tế
