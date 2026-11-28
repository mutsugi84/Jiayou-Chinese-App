# Kiến trúc SDLC

```mermaid
flowchart LR
  Web[apps/web] --> Core[packages/core]
  Web --> Zh[packages/lang-zh]
  Web --> UI[packages/ui]
  Zh --> Schema[packages/content-schema]
  Web --> Local[IndexedDB / outbox]
  Local --> API[Sync API]
  API --> DB[Supabase / RLS]
  Web --> Router[AI router server-only]
  Schema --> Packs[content/zh và manifest]
  Packs --> Web
```

Giữ modular monolith. Chuyển app theo nhánh và task riêng; giữ route/cookie, IndexedDB namespace, JSON event cũ và migration. Core thuần, fixture ngôn ngữ thứ hai; lang-zh không import UI. Chốt contract, kiểm import, build có dấu cách, kiểm Auth/RLS và offline trước merge. Hosting qua spike G1.
