# WEBSITE-016 — Changelog

> **Đang làm.** S1 (khung Portal) xong code, chờ cổng mắt. S2, S3 chưa bắt đầu.

## S1 — Khung Portal (2026-12-31)

**Người dùng thấy gì khác**

- Trong một shop có menu trái (Website: Trang, Menu, Lịch sử xuất bản; Cửa hàng: Dịch vụ, Hồ sơ shop) và ô chuyển shop. Trên màn
  hẹp hơn 1024px, menu nằm trong ngăn kéo "Mở menu". Không phải Owner thì chỉ thấy Hồ sơ shop.
- Thanh trên: đường dẫn màn, "Mở site" (Owner, site đã xuất bản), menu tài khoản (Đăng xuất; Job nền cho PlatformAdmin).
- Lịch sử xuất bản thành màn riêng `/shops/{id}/website/history`, không còn nằm cuối màn Website.
- Dialog giữ focus bên trong, đóng thì trả focus về nút đã mở; phần nền không bấm được khi dialog mở.
- Editor bỏ thanh Portal phía trên. Bố cục bên trong editor chưa đổi (S2).

**Code**

- `packages/ui`: thêm `radix-ui`, `lucide-react` (#138); `Badge`, `Card`, `EmptyState`, `HoverCard`, `Menu`, `Popover`, `Sheet`, `Tooltip`;
  `Dialog` chuyển sang Radix, giữ nguyên props; `Button` thêm `ghost`, `destructive`, cỡ `icon`. Package có vitest.
- `apps/portal/src/components/shell/`: `AppShell`, `ShopSidebar`, `ShopSwitcher`, `AccountMenu`, `OpenSiteLink`, `PageLayout`, `AuthLayout`.
- Bảng màu Portal ở `apps/portal/src/styles/app.css`. `apps/web` và `packages/theme-engine` không đổi.

**Lệch so với plan**

- Menu tài khoản là popover chứa nút, không phải menu thả: "Job nền" cần khung còn mở để báo lỗi hoặc đưa link khi tab mới bị chặn.
- `/` chuyển thẳng sang `/shops` (trước là trang trống chỉ có chữ "vsite portal").
- Bỏ ô "Sắp menu" ở màn Website vì menu trái đã có mục Menu.
- `HoverCard` có sẵn nhưng chưa nơi nào dùng, chờ T7.

**Bẫy đã gặp**

- Mở popover Radix trong jsdom mất khoảng 30 giây: `nwsapi` đệ quy với `:modal`/`:fullscreen`. Đã vá ở `packages/ui/src/testing/jsdom-radix.ts`;
  package nào test component Radix thì nạp file này trong setup.
- Dialog modal ẩn phần nền khỏi `getByRole`. Test cần đọc phần nền lúc dialog mở phải thêm `hidden: true`.

**Test sửa vì đổi chỗ, không nới khẳng định:** Đăng xuất và Job nền (nay trong menu tài khoản), link Website/Menu (nay ở menu trái), rollback
(nay ở màn Lịch sử). Ca "đang rollback thì khoá Xuất bản" nay đi qua điều hướng giữa hai màn.

**Chưa kiểm:** chạy với BE thật (máy không có BE chạy). Ảnh chụp dùng app thật trên Chromium với API giả, ở 375, 1366 và 1920px.
Editor ở 375px còn tràn ngang 170px, T5 xử lý.
