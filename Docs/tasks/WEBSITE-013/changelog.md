# WEBSITE-013 — Changelog

## 2026-12-31 — Khối `LogoStrip` "Dải logo" + primitive `Carousel`

Spec (đã duyệt): [`trade-mark.md`](../../component-refs/trade-mark.md) · Registry: [`registry-diff.md`](registry-diff.md).
Mới làm 1 trong 6 khối của WEBSITE-013.

- Type mới `LogoStrip` / `LogoStrip01`: lưới logo 1 hoặc 2 hàng trượt ngang, logo không bị cắt, mỗi logo gắn được liên kết, không giới hạn số logo.
- Primitive `Carousel` (**WEBSITE-012 T6 làm sớm, #133**): HTML server là dải cuộn scroll-snap; sau hydrate có mũi tên, chấm (tuỳ chọn),
  phím ←/→, tự chạy 4 giây kèm nút tạm dừng. `slide="full"` (một ô mỗi màn) sẵn cho Hero slider, Gallery carousel.
- `SURFACE_FRAME` tách từ `Card` thành primitive riêng; markup `Card` không đổi.
- Test mới giữ luật "hook tương tác chỉ nằm trong primitive" (`theme-vars.node.test.tsx`).
- `ssr-hydrate.test.tsx` bật `IS_REACT_ACT_ENVIRONMENT`: đây là khối đầu tiên đổi state sau hydrate. Điều kiện so sánh giữ nguyên.
- Fixture cây `valid-logo-strip.json`, FE và BE cùng đọc. Ảnh mẫu lab: 8 logo tự vẽ (tên tự đặt), 4 huy hiệu từ `apps/image_template`.
- Không đổi OpenAPI, không đổi code BE (chỉ thêm ca test).

### Kiểm chứng

- Test xanh: `builder-components` 1431, `builder-renderer` 53, `builder-core` 141, `lab` 71, `web` 282, `portal` 466. Build `web`, `portal` xanh.
- BE: `ComponentSchemaTests` 186; `PageTreeValidatorTests` + `WebsiteConfigCatalogTests` 139. Không cần Docker.
- Lab: 54 ảnh (1440/375/narrow × theme a/b) và 18 ảnh editor + khối lồng, 0 ô lỗi; 4 ảnh `elegant`/`modern`.
- Chromium thật: mũi tên, phím, khoá ở cuối dải, tự trượt rồi quay về đầu, tạm dừng/chạy tiếp, giảm chuyển động.
- Lỗi bắt được khi xem ảnh: mũi tên đè logo đầu ở 1 hàng ⇒ nhô ra mép; khối lồng trong Section không có lề ⇒ mũi tên nằm trong mép.

### Còn lại

- **Cổng mắt** đạt 2026-12-31, cả logo nhỏ và banner lớn (phần 3 của phiếu).
- Logo tối trên theme tối khó thấy (giới hạn đã ghi trong Spec).
- Cổng mắt S1 của WEBSITE-011 chưa "đạt": đổi cách làm phong cách thì xem lại khối này.

## 2026-12-31 — "Cỡ hình": logo nhỏ / banner lớn

- Prop mới `imageSize` (`logo` mặc định, `large`). Banner: khung 3:1, ảnh phủ kín, 2 banner khi khối từ 48rem, hẹp hơn thì 1 và lộ banner kế.
- Preset ảnh `320x96,inside` → `1200x1200,inside`, đổi trước khi khối phát hành. Một ô ảnh dùng cho cả hai cỡ; ảnh logo nặng hơn.
- Tên khối thành "Dải logo, banner". `Carousel` thêm `slide="half"` và tính khe; `Media` thêm `ratio="3/1"`.
- Kiểm chứng: `builder-components` 1440 test, `builder-renderer` 53, `builder-core` 141, `lab` 71, `web` 282, `portal` 466; BE 186 + 139. Lab 78 + 26 ảnh,
  0 ô lỗi. Chromium: mũi tên tới và lui đúng ở 1440 và 375.

## 2026-12-31 — Demo của lab dùng ảnh thật và kho `apps/image_template`

- Fixture của Hero, CtaBand, FeatureGrid, Gallery, ImageText, Testimonials và dữ liệu dịch vụ mẫu bỏ ảnh giữ chỗ `sample-*`. Ô ảnh chụp dùng `spa/…`
  có sẵn; nền, icon, ảnh đại diện lấy từ `apps/image_template` (18 ảnh mới nhập). Chú thích sửa cho khớp ảnh.
- FeatureGrid thêm ca `team` (đội ngũ phòng khám); ca `many` dùng tám icon cùng một bộ.
- Giữ `sample-light` ở hai ca `lightImage*` của Hero: ảnh xấu nhất có chủ đích để đo tương phản (R8).
- Test mới ở `lab-context.test.ts`: fixture trỏ ảnh không có trong lab ⇒ đỏ.
- `apps/image_template/INDEX.md`: lệnh nhập nhận `PAD=0` cho ảnh đại diện đã có nền tròn.
- Không đổi component, manifest, contract. Kiểm chứng: test + typecheck + lint `builder-components`, `lab`; lab chụp 1440 và 375, 0 ô lỗi.
