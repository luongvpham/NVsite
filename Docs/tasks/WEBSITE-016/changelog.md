# WEBSITE-016 — Changelog

> **Chờ người xem.** S1 (khung Portal) đã đạt cổng mắt. S2 (editor rộng) và S3 (sửa tại chỗ) xong code.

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

## S2 — Editor rộng (2026-12-31)

**Người dùng thấy gì khác**

- Màn soạn trang chiếm cả cửa sổ. Thư viện khối và bảng thuộc tính đóng mặc định; trang hiện kèm header, footer thật của website (chỉ xem,
  bấm vào có lời dẫn sang màn Menu hoặc Hồ sơ shop).
- Bấm vào khối: khối sáng viền, có thanh nổi (kéo, tên, chọn khối ngoài, lên, xuống, xoá, ảnh, Cài đặt). Dấu + ở mép trên và dưới khối
  mở thư viện và chèn đúng chỗ đó.
- Thư viện: mỗi kiểu một ảnh chụp nhỏ, rê chuột hoặc Tab tới thì hiện ảnh lớn kèm mô tả.
- Nút xem khổ máy tính / điện thoại. Cửa sổ hẹp hơn 1024px thì báo mở bằng máy tính, không tải bản nháp.

**Code**

- `components/website/`: tách `editor-shell` thành `editor-topbar`, `editor-panel`, `inspector-panel`; thêm `canvas-overlay` (lớp công cụ ngoài cây
  render); `component-palette` đổi tên thành `block-library`. `hooks/use-site-chrome.ts` dùng chung cho canvas và Xem trước.
- `pnpm lab:previews` chụp 23 ảnh vào `packages/builder-components/previews/` (#137); `tests/previews.test.ts` giữ đủ ảnh, ≤ 40 KB.

**Lệch so với plan:** ảnh chụp của 10 khối nhiều chữ dùng khung 1024 thay vì 1440 để đọc được ở cỡ nhỏ. Mô tả khối trong thư viện đổi mã kiểu
(`RichText01`) thành tên người dùng thấy.

## S3 — Sửa tại chỗ (2026-12-31)

**Người dùng thấy gì khác**

- Bấm vào tiêu đề, mô tả hay bất kỳ dòng chữ nào của khối là gõ được ngay. Enter hoặc bấm ra ngoài thì nhận, Esc thì bỏ.
- Chữ có định dạng mở trình soạn đúng chỗ chữ gốc, thanh định dạng nổi phía trên. Bấm ra ngoài hoặc Esc thì đóng và giữ phần đã gõ (A7).
- Bấm icon, ảnh, nút thì hiện khung nhỏ để thay. Ảnh nền và ảnh còn trống: nút "Ảnh" trên thanh của khối.
- Tên, giá dịch vụ: lời dẫn sang màn Dịch vụ.
- Ô "Liên kết tới" gõ tay được (trước chỉ dán được, vì Engine từ chối từ ký tự đầu tiên), và báo khi nút đang trỏ tới trang trong website.

**Code**

- `builder-components`: cờ `inlineEdit` + `data-vs-edit` ở mọi khối (#136); tắt cờ thì HTML không đổi. `RichTextEditor` có chế độ `inline`.
- `apps/portal/src/lib/inline-edit/`: `InlineEdit` (cú bấm mở gì, `commit()`), `edit-target`, `text-session`, `caret`. Giao diện ở
  `components/website/inline-editors.tsx`, dùng lại `Inspector` cho đúng một field.
- `packages/ui`: `Popover` nhận `anchor` thay cho `trigger`; `HoverCard` nhận `disabled`.

**Lệch so với plan**

- Câu trả lời Hỏi đáp **luôn mở** trong editor, không chỉ khi khối được chọn: mở lúc chọn sẽ đẩy chỗ vừa bấm chạy đi.
- Nút đổi ảnh có ở **mọi** khối có ảnh cấp đầu (gồm Hero02), không chỉ khối ảnh nền: ảnh còn trống ở vài khối không vẽ gì nên không bấm trúng.
- Trình soạn định dạng nằm trong DOM của trang, ngay trước phần tử gốc, thay vì phủ lên: phông, màu, chỗ ngắt dòng giống hệt mà không phải đo.
- T10–T12 gộp trong một commit vì cùng sửa `inline-edit.ts` và `inline-editors.tsx`.

**Bẫy đã gặp**

- StrictMode chạy effect hai lần: chép `style` của phần tử gốc phải làm trước khi ẩn nó, không thì trình soạn cũng bị ẩn.
- DOM chữ là của React: phiên gõ phải trả phần tử về đúng chữ trong cây rồi mới `dispatch`.
- Lexical cần `Range.getBoundingClientRect`; jsdom không có, đã vá ở `apps/portal/src/test/setup.ts`.
- Đừng chạy hai nửa bộ test portal cùng lúc: các ca autosave dùng đồng hồ giả bị quá giờ dù code đúng.

**Đã kiểm trên app thật** (Chromium, BE thật, 1366px): gõ, chốt, hoàn tác, Esc, trình soạn khớp vị trí chữ gốc (lệch < 1px), đổi icon, nút, mở hộp tải ảnh,
phím cách trong câu hỏi, Xem trước khi đang gõ dở, bôi đen quá mép ô, kéo-thả chữ, kéo-thả khối (1920px).

## Sau review (2026-12-31)

[`review.md`](review.md) tìm ra 3 lỗi hành vi nặng mà bộ test không bắt; đã sửa hết kèm test:

- Chuyển shop bằng ô chuyển rồi Lưu có thể ghi dữ liệu shop này sang shop kia ⇒ layout `/shops/$shopId` dựng lại màn khi đổi shop.
- Bôi đen chữ quá mép ô thì ô đóng, Delete kế tiếp xoá cả khối ⇒ cú bấm bắt đầu từ trong ô không còn tính là bấm ra ngoài.
- Gõ thử rồi xoá ở ô liên kết làm mất link nội bộ của nút ⇒ chỉ nút "bỏ liên kết" mới bỏ.
- Khác: kéo-thả chữ mất chữ; header/footer tải muộn cắt ngang lúc gõ; phím tắt khi thư viện đang mở; focus sau khi đóng ô; link chỉ có `https:`; trạng thái
  "Đã lưu" khi còn đang gõ.

## Thêm / xoá mục ngay trên trang (2027-01-01, góp ý của người dùng khi xem S3)

Áp cho mọi khối có danh sách: Lưới điểm nổi bật, Thư viện ảnh, Hỏi đáp, Các bước, Chỉ số, Lời chứng thực, Dải logo.

- Thanh nổi của khối có nút "Thêm ảnh / câu hỏi / thẻ…". Mục mới vào cuối danh sách, có sẵn chữ mẫu (`apps/portal/src/lib/new-list-item.ts`), trang cuộn tới và
  nháy viền. Đủ `maxItems` thì nút tắt. Nút "+ Thêm" trong Cài đặt dùng chung nội dung mẫu.
- Rê vào một mục ⇒ khung quanh mục và nút xoá riêng mục đó. Mỗi lần thêm/xoá là một bước hoàn tác (`builder-core`: op trỏ vào cả một mục không gộp với op trước).
- Mục chưa có ảnh hiện ô "Bấm để chọn ảnh" (trước đây ảnh trống bị ẩn trong editor). Site khách xem không đổi: Thư viện ảnh và Dải logo bỏ mục trống, thẻ có ảnh
  thì chỉ hiện chữ.
- Khối gắn `data-vs-item` ở gốc mỗi mục, chỉ khi `inlineEdit`. `inline-edit.node.test.tsx` quét mọi khối có danh sách.
- **Lưu ý:** chữ mẫu là nội dung thật; quên sửa mà xuất bản thì khách sẽ thấy.
- Chưa có: đổi thứ tự mục và chú thích cho ảnh chưa có chú thích ngay trên trang, cả hai vẫn ở Cài đặt.

## Chưa làm xong / theo dõi

1. ~~Gõ tiếng Việt bằng bộ gõ ngay trên trang (R1)~~ — người dùng đã thử, đạt (2027-01-01).
2. Chưa thử Firefox, Safari, và tải ảnh thật lên từ khung nổi.
3. Bàn phím: Enter ở khung khối chỉ chọn khối, chưa mở được sửa tại chỗ. Đường thay thế là Cài đặt.
4. Ô liên kết chưa chọn được trang trong website, chỉ nhập đường dẫn (có từ trước).
5. Sau khi gõ xong và nhấn Enter, khối vẫn đang được chọn nên Delete xoá khối (Hoàn tác lấy lại được). Giữ vì đây là cách chọn/xoá khối chung của editor.
6. Trang hệ thống: chỗ bị khoá vẫn hiện viền khi rê chuột, bấm mới có lời báo.
