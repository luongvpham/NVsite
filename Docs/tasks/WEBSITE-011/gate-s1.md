# WEBSITE-011 — Cổng mắt S1

**Trạng thái: Chờ người duyệt — S2 chưa mở.**

Nhánh `feature/WEBSITE-011-S1`. S2 chỉ mở khi mục "Kết luận" ở cuối ghi **đạt**.

## Cách xem

```bash
pnpm --filter @vsite/lab dev        # http://localhost:5180
```

Bốn đường dẫn (mở sau khi lab chạy):

| Phong cách | Khung 1440 | Khung 375 |
|---|---|---|
| elegant | http://localhost:5180/#/p/spa?style=elegant | http://localhost:5180/#/p/spa?style=elegant&frame=375 |
| modern | http://localhost:5180/#/p/spa?style=modern | http://localhost:5180/#/p/spa?style=modern&frame=375 |

(`frame` mặc định là `1440` nên không cần ghi; `frame=375` ép khung điện thoại. Không có `?style=` = giao diện cũ theme a/b, để so sánh.)

Bảng so sánh chụp sẵn: `apps/lab/.shots/contact-sheet.html` (chạy lại bằng
`node apps/lab/scripts/shoot.mjs --pages spa --styles elegant,modern --frames 1440,375`).
Ảnh chụp từng trang: `apps/lab/.shots/Page_spa__{1440|375}__{elegant|modern}.png`.

## Checklist

- [ ] Chữ Việt đủ dấu, không dấu rời / bị cắt (tiêu đề serif của elegant, chữ nhỏ ở 375).
- [ ] Hai phong cách khác nhau rõ ở: chữ (font, cỡ), nút (outline vs solid), thẻ, ảnh (bo góc, tỉ lệ), khoảng trắng.
- [ ] Khối nền màu (CtaBand nền primary, Section nền primary) đọc được, nút không "tàng hình".
- [ ] Các khối cũ **chưa** theo phong cách là DỰ KIẾN (S2), không tính lỗi:
  - ServiceGrid, Testimonials, Gallery, Faq, Stats, Steps, ServiceHighlight, RichText, Section chưa lên primitive nên chỉ đổi font/màu, không đổi nút/thẻ/khoảng cách theo recipe;
  - ServiceGrid trên trang spa vẫn dùng ảnh SVG núi (dữ liệu dịch vụ dùng chung của lab, không dùng `spa/item-*`);
  - ServiceGrid/Gallery 3 cột ở 375px (khối cũ);
  - Header/Footer (SiteLayout) một dáng, thuộc WEBSITE-012.

Ghi chú nhìn ảnh chụp (người làm, không thay cho mắt người):

- elegant 1440: serif Playfair cho tiêu đề, nền kem, nút outline, thẻ bo lớn nền be, CtaBand nền hồng đất; ảnh Hero tối, chữ trắng đọc được.
- modern 1440: sans đậm, nền xám xanh nhạt, nút solid xanh #1d4ed8, thẻ vuông viền mảnh, CtaBand nền xanh; khác elegant rõ.
- 375: cả hai xếp một cột đúng, không tràn ngang; ServiceGrid/Gallery 3 cột chật (khối cũ, dự kiến).

## Ảnh mẫu bị cắt lệch tỉ lệ

Ảnh gốc được cắt giữa về tỉ lệ đích. File WebP đã cắt nằm ở `apps/lab/public/samples/spa/{vị-trí}.webp` (25 file, q82, tổng 1,60 MB, lớn nhất gallery-06 221 KB).

**Lệch > 20% — xin xem bản đã cắt:**

| Ảnh | Lệch | Gốc → đích | Lưu ý | File |
|---|---|---|---|---|
| cta-01-dark | 23,8% | 16:9 → 21:9 | chủ thể ở góc phải dưới, chữ CtaBand có thể đè lên | `apps/lab/public/samples/spa/cta-01-dark.webp` |
| cta-02-light | 23,8% | 16:9 → 21:9 | hoa chạm mép phải (như gốc) | `apps/lab/public/samples/spa/cta-02-light.webp` |
| imagetext-03 | 33,3% | 1:1 → 3:2 | 3 khuôn mặt còn nguyên, cắt phần chân | `apps/lab/public/samples/spa/imagetext-03.webp` |

**Lệch 3–20%:**

| Ảnh | Lệch | Gốc → đích | File |
|---|---|---|---|
| imagetext-01 | 6,3% | 3:4 → 4:5 | `apps/lab/public/samples/spa/imagetext-01.webp` |
| person-01 | 6,3% | 3:4 → 4:5 | `apps/lab/public/samples/spa/person-01.webp` |

## Cần người xác nhận

Các thay đổi này tác động cả site đang chạy (không phong cách):

1. Chữ trên khối nền primary/secondary giờ tự đổi màu cho đọc được (Section01/02 nền primary: chữ đen thành trắng trên theme a). Dự kiến theo #129.
2. ImageText + CtaBand dựng lại bằng primitive: tiêu đề desktop to hơn ~12px (`text-2xl` thành `text-vs-h2`, như FeatureGrid đã làm), nút cao thêm 4px (tối thiểu 44px), line-height thân 1.5 thành 1.6. Phương án khác: dùng cỡ h3 (22px).
3. Card/Badge mặc định và mọi khối có `background` giờ đặt khung màu: nếu text/textMuted của shop < 4.5 trên surface/background thì chữ đổi sang màu suy ra (vd textMuted #9ca3af trên trắng thành đậm hơn). Theme lab a/b không bị ảnh hưởng (0 ảnh khác). Cải thiện đọc được nhưng ngoài danh sách ngoại lệ.
4. (Đã sửa theo phương án a) Nút solid trên nền sáng background/surface/border giữ nguyên primary + nhãn màu nền như cũ, kể cả khi primary < 3:1 (R5 chấp nhận). Nếu muốn nút luôn đạt 3:1 thì phải đồng bộ cả trang (phương án b).

## Câu hỏi thiết kế

- Card `flat` và `filled` chỉ khác bo góc; contrast `soft` = không đổi palette. Có chấp nhận?
- elegant: eyebrow + ornament line, có thể ra 2 dấu trang trí; deco span render cả khi không có heading.
- elegant mọi nút là outline: Hero01 trên ảnh và dải CtaBand nền primary có 2 nút (chính/phụ) trông giống nhau.
- modern primary xanh #1d4ed8, trong khi tham chiếu ngành làm đẹp (moodboard) phần lớn trung tính.
- Nhiều ảnh Nano Banana có dấu ✦ nhỏ góc phải dưới (watermark công cụ?), có sẵn trong PNG gốc.
- A1: 6 font hiện có có đủ để 8 phong cách khác nhau rõ không?

## Kết luận

Kết luận: đạt / chưa đạt — lý do:

Người duyệt:

Ngày:
