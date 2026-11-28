# Jiayou Chinese

PWA học tiếng Trung phổ thông miễn phí cho người Việt, từ Nhập môn tới HSK 9. G0 là prototype nội bộ với học liệu nháp.

## Chạy G0 trên Windows

Cần Node.js 22 hoặc mới hơn. Mở PowerShell tại thư mục dự án và chạy:

```powershell
node scripts/serve.mjs
```

Mở http://127.0.0.1:4173 và đi qua Hôm nay → Bài học → Phản hồi → Học lại.
Có thể mở trực tiếp `prototype/index.html` nếu môi trường chặn cổng local.

```powershell
node --test tests/g0-smoke.test.mjs
```

Xem [ledger](docs/implementation-ledger.md), [phạm vi](docs/product.md) và [bằng chứng G0](docs/evidence/g0.md).
