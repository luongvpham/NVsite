# WEBSITE-011 — Nhu cầu dữ liệu

> **Đã chốt 2026-12-09 — chưa code** (cùng nhịp với [`plan.md`](plan.md))

**Không cần API, không cần BE.** Mọi màn hình của task này nằm trong `apps/lab`, đọc dữ liệu tĩnh trong repo.
Site thật (`apps/web`) chỉ thêm việc nạp font; dữ liệu theme vẫn lấy từ snapshot như cũ ([site-view.tsx:33](../../../apps/web/src/components/site-view.tsx#L33)).

## Màn → dữ liệu

| Màn | Dữ liệu mỗi item | Dữ liệu toàn trang | Nguồn |
|---|---|---|---|
| Trang mẫu `#/p/{kit}?style=` | props từng khối (như fixture) | danh sách khối theo thứ tự, bộ ảnh ngành, phong cách mặc định của bộ | page fixture trong `apps/lab` + `image-library.json` |
| Ma trận `#/m/{Type}` | fixture `default` của từng variant | danh sách 8 phong cách | `src/fixtures.ts` + Style Profile |
| Ô chọn phong cách | id, tên tiếng Việt, trạng thái `draft`/`approved` | — | Style Profile |
| Ký phong cách | người ký, ngày, ghi chú | — | Trường trong chính Style Profile, sửa bằng commit (không có UI ghi) |
| Nhập ảnh | tên file = nhãn `{bộ}/{vị-trí}` | danh sách ảnh mong đợi + tỉ lệ + cỡ | `image-library.json` |

## Câu hỏi mở — đã có quyết định

| # | Câu hỏi | Quyết định | Xem |
|---|---|---|---|
| Q1 | Nguồn font | Tự host (`@fontsource-variable/*`), subset `latin` + `latin-ext` + `vietnamese`; chỉ 6 font đã có trong `config/theme-tokens.json` | plan §4 #130 |
| Q2 | Style Profile sống ở đâu | `packages/theme-engine/src/styles/` (TS có kiểu); chưa đưa vào `config/` | plan §4 #128 |
| Q3 | Baseline ảnh chụp trên máy nào | Chỉ Linux, trong container Playwright cố định version; Windows chạy test nhưng bỏ so pixel | plan §4 #131 |
| Q4 | Ảnh mẫu commit hay để ngoài | Commit WebP cỡ-lab vào `apps/lab/public/samples/`; PNG gốc người giữ ngoài repo; không LFS | plan §4 #132 |
| Q5 | Đổi nền khối có phải đổi Registry? | Không. `background` vẫn nhận key màu theme ([shell-values.ts](../../../packages/builder-components/src/primitives/shell-values.ts) `asBackground`); màu chữ tự suy ra trong `BlockShell` | plan §4 #129 |
