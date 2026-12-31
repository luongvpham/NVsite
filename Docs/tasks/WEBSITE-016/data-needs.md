# WEBSITE-016 — Nhu cầu dữ liệu

> **Đã chốt 2026-12-31** (cùng nhịp với [`plan.md`](plan.md))

**Không cần endpoint hay field mới.** Mọi dữ liệu dưới đây Portal đã gọi được.

| Màn | Dữ liệu | Nguồn có sẵn |
|---|---|---|
| Khung Portal: ô chọn shop | tên, logo, trạng thái, vai trò của từng shop | `useListShops` |
| Khung Portal: menu trái | vai trò tại shop đang mở (ẩn mục chỉ dành cho Owner) | `isShopOwner` trên `useListShops` |
| Editor: thanh trên | tên trang, danh sách trang để chuyển nhanh | `draft.page`, `useListPages` |
| Editor: header/footer quanh trang (Q2) | tên và logo shop, menu nháp, danh sách trang | `useGetShop`, `useGetNavigation`, `useListPages` (`site-preview.tsx` đang gọi đúng bộ này) |
| Thư viện khối: ảnh xem trước | một ảnh WebP mỗi kiểu khối | file tĩnh trong repo, không qua API |

## Câu hỏi mở

| # | Câu hỏi | Quyết định |
|---|---|---|
| Q1 | Bảng thuộc tính bên phải có ẩn mặc định như thư viện khối không | Ẩn, mở khi cần bằng nút "Cài đặt" trên khối (người, 2026-12-31) |
| Q2 | Khi dựng trang có hiện header/footer thật của website quanh nội dung không | Có, chỉ để xem; bấm vào thì dẫn sang màn Menu hoặc Hồ sơ shop (người, 2026-12-31) |
| Q3 | Chủ shop có dùng trên điện thoại không | Màn quản trị dùng được trên điện thoại; màn dựng web cần từ 1024px, nhỏ hơn thì báo mở bằng máy tính (người, 2026-12-31) |
