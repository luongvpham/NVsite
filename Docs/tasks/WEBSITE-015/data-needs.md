# WEBSITE-015 — Nhu cầu dữ liệu

> **ĐANG LẬP — chưa chốt** (cùng nhịp với [`plan.md`](plan.md))

**Không cần endpoint JSON mới.** Danh mục ảnh nằm trong bản build của FE; BE chỉ phục vụ file ảnh và kiểm mã khi lưu.

## Màn → dữ liệu

| Màn | Dữ liệu mỗi item | Dữ liệu toàn trang | Nguồn |
|---|---|---|---|
| Lưới chọn nền (Inspector, nhóm "Khung") | mã, nhãn tiếng Việt, nhóm, tông sáng/tối, kiểu phủ/lặp, URL ảnh, đã ẩn hay chưa | danh sách nhóm | catalog |
| Lưới chọn hình minh hoạ (từng thẻ) | mã, nhãn tiếng Việt, nhóm, URL ảnh, đã ẩn hay chưa | danh sách nhóm | catalog |
| Khối trên site và canvas | mã ảnh, mức phủ | kiểu phủ/lặp, kích thước theo mã | props trong cây + artifact render |

## Câu hỏi mở

| # | Câu hỏi | Quyết định |
|---|---|---|
| Q1 | Ai được chọn | Đội vsite và chủ shop, cùng một màn (người, 2026-12-29) |
| Q2 | Làm nền hay icon trước | Cả hai (người, 2026-12-29) |
| Q3 | Bản quyền | Người xác nhận được phép dùng (2026-12-29) |
| Q4 | Thêm ảnh vào thư viện bằng cách nào | **Chờ người** — đề xuất: qua PR, chưa làm màn quản trị |
| Q5 | Hình minh hoạ dùng ở khối nào | **Chờ người** — đề xuất: kiểu mới của Lưới điểm nổi bật trước |
| Q6 | Lớp phủ trên ảnh nền | **Chờ người** — đề xuất: phủ màu theme, 3 mức, luôn có |
