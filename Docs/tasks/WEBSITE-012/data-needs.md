# WEBSITE-012 — Nhu cầu dữ liệu

> **Đã chốt 2026-12-22** (cùng nhịp với [`plan.md`](plan.md))
>
> Mọi câu hỏi mở đã có quyết định (2026-12-18).

**Không cần API, không cần BE.** Mọi màn hình nằm trong `apps/lab`, đọc dữ liệu tĩnh trong repo. Site thật (`apps/web`)
không đổi: `SiteLayout` không nhận kiểu header/footer ⇒ dáng hiện tại.

## Màn → dữ liệu

| Màn | Dữ liệu mỗi item | Dữ liệu toàn trang | Nguồn |
|---|---|---|---|
| Trang mẫu ngành `#/p/{ngành}?style=` | props từng khối (như fixture) | danh sách khối theo thứ tự riêng của ngành, kiểu header/footer, phong cách mặc định (tạm `elegant`/`modern`) + phong cách đích của bộ ảnh | `apps/lab/src/pages/{ngành}.ts` + `image-library.json` |
| Ô chọn Header/Footer trong lab | id kiểu + tên tiếng Việt | — | hằng trong `builder-renderer` (const object, #19) |
| Phiếu tham chiếu | link, đường dẫn ảnh ngoài repo, thích/bỏ, ngành, nội dung shop nhập | — | `Docs/component-refs/{tên}.md` (người điền) |
| Spec biến thể | key, label, description (#122), prop mới, preset ảnh, primitive, hành vi, a11y | — | cùng file phiếu, mục "Spec" (agent viết, người duyệt) |
| Khối có tương tác (Gallery carousel, coverflow, Hero slider) | ảnh + chú thích (Gallery: props hiện có); Hero slider: danh sách ảnh (prop mới) | tự chạy bật/tắt (prop mới) | prop manifest (duyệt ở S2) |

## Câu hỏi mở — đã có quyết định

| # | Câu hỏi | Quyết định | Xem |
|---|---|---|---|
| Q1 | Demo đặt ở đâu | Trang mẫu trong lab | plan §4 |
| Q2 | Lưu kiểu Header/Footer cho site thật | Chưa — chỉ prop của `SiteLayout`, lab truyền vào; trường snapshot + Portal là task sau | plan §4 #134 |
| Q3 | Phong cách cho ngành chưa có profile | Tạm `elegant`/`modern`, ghi phong cách đích | plan §4 |
| Q4 | Thư viện carousel | Không; HTML/CSS trước + hook sau hydrate trong primitive | plan §4 #133 |
| Q5 | Ảnh tham chiếu để đâu | Ngoài repo (`C:\WorkSpace\MyProject\References\{tên}\`), phiếu trong repo | plan §4 #135 |
| Q6 | Preset ảnh cho masonry / lightbox (BE chỉ lưu bản vuông 800px khi upload vào Gallery) | **Hoãn masonry + lightbox** sang task có BE (đổi preset + sinh lại ảnh cũ). Task này làm carousel + coverflow, dùng tốt với ảnh vuông | plan §2 phát hiện 5, §4 |
