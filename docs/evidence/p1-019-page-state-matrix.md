# P1-019 · UI state matrix

The shared App Router fallback and offline notice apply across all routes. An empty state is shown when a route has no verified Phase 1 data; no sample metrics or lesson cards are substituted.

| Route | Loading | Empty | Error | Success | Offline |
|---|---|---|---|---|---|
| `/`, `/today` | `app/loading.tsx` | Home explains that no approved lesson or review cards are available | `app/error.tsx` | Home actions and greeting | Global `OfflineNotice` |
| `/lesson` | `app/loading.tsx` | No approved Phase 1 lesson | `app/error.tsx` | Not reachable until content is approved | Global `OfflineNotice` |
| `/review` | `app/loading.tsx` | No due review cards | `app/error.tsx` | Not reachable until review data exists | Global `OfflineNotice` |
| `/lookup` | `app/loading.tsx` | Dictionary source is missing | `app/error.tsx` | Not reachable until dictionary data is verified | Global `OfflineNotice` |
| `/progress` | `app/loading.tsx` | No verified Phase 1 events; no metric is shown | `app/error.tsx` | Source label and explanatory copy | Global `OfflineNotice` |
| `/tai-khoan` | `app/loading.tsx` | Local account unavailable message if Supabase is absent | `app/error.tsx` plus localized status messages | Account form or signed-in state | Global `OfflineNotice` |
| `/dev/ui` | `app/loading.tsx` | Not applicable | `app/error.tsx` | Catalog when its development flag permits it | Global `OfflineNotice` |

This matrix documents implementation paths. It is not a claim that G1 accessibility or offline acceptance has passed; those checks remain in P1-021/P1-025.
