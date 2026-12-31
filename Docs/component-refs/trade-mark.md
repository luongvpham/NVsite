# Phiếu: trade-mark

> Sao chép file này thành `Docs/component-refs/{tên}.md`. Quy trình: [README](README.md). Chỉ điền phần 1; phần 2 do agent viết; phần 3 do bạn duyệt.

## 1. Người điền

- **Tên gọi:** trade-mark
- **Nguồn (link):** https://concung.com/sua-tuoi-cac-loai-101842.html
- **Ảnh desktop:** `D:\WorkSpace\vsite-ref\trade-mark\desktop.jpg` (ngoài repo, không commit)
- **Ảnh mobile:** `D:\WorkSpace\vsite-ref\trade-mark\mobile.jpg`
- **Thích điểm gì:** "không giới hạn hình, có slide tự động hoặc manual để xem các icon bị ẩn (do screen không show hết được), và có link khi click vào icon"
- **Bỏ gì / không lấy:** "Không bỏ gì"
- **Hiệu ứng (tả bằng lời):** slide tự động hoặc manual để xem các icon bị ẩn
- **Ngành dùng:** tất cả
- **Nội dung shop sẽ nhập:**tiêu đề, có thể có mô tả nhỏ, và các item gồm icon/image và link của nó

---

## 2. Agent viết (Spec)

> Task: **WEBSITE-013** · đề xuất Registry: [`registry-diff.md`](../tasks/WEBSITE-013/registry-diff.md).
> Người chốt qua chat (2026-12-31): khối mới "Dải logo"; làm luôn phần trượt dùng chung; hỗ trợ cả **1 hàng và 2 hàng**.

### Khối và biến thể
- **Component `type`:** mới — `LogoStrip`, tên trong palette "Dải logo", nhóm "Content".
- **Key biến thể:** `LogoStrip01` · **label:** Lưới logo trượt ngang
- **`description`** (#122): "Dùng khi muốn trưng nhiều logo thương hiệu, đối tác hoặc chứng nhận, mỗi logo bấm vào được, mà không chiếm nhiều chiều cao trang. Không dùng khi là ảnh chụp không gian hay sản phẩm cần xem rõ (chọn Thư viện ảnh)."
- **`usesProps`:** `heading`, `intro`, `items`, `rows`, `autoplay`, `background`, `paddingY`, `maxWidth` · **`requiresProps`:** `items`

### Bổ sung: cỡ hình lớn (2026-12-31)

Người yêu cầu qua chat: "đảm bảo component vừa build cũng support được dạng này. Cấu trúc y chang nhưng size image lớn hơn".
Tham chiếu: `D:\WorkSpace\vsite-ref\trade-mark\big-size-desktop.jpg`. Mục này thắng khi khác với các mục còn lại của phần 2.

**Nhìn thấy trong ảnh:** 2 banner nằm ngang (khoảng 3:1) lấp đầy bề rộng, bo góc, cách nhau một khe nhỏ, không viền, không đệm, mũi tên hai bên.

**Vì sao bản hiện tại không ra được:** ô cao cố định, có đệm và viền, luôn hơn 6 cột; ảnh tải lên chỉ lưu tối đa 320×96 nên phóng to sẽ mờ.

**Đổi gì** (vẫn là `LogoStrip01`, không thêm biến thể vì cấu trúc và dữ liệu giữ nguyên):

| Prop | Đổi |
|---|---|
| `imageSize` "Cỡ hình" (mới, `select`) | `logo` = Logo nhỏ (mặc định, dáng đang có) · `large` = Banner lớn |
| `items[].image` | preset `320x96,inside` → `1200x1200,inside` (có sẵn, giữ tỉ lệ), để một ô ảnh dùng cho cả hai cỡ, đổi cỡ không phải tải lại. Thêm gợi ý: "Banner lớn: nên dùng ảnh ngang 3:1, từ 1200×400" |

Đổi preset lúc này an toàn vì khối chưa phát hành. Đánh đổi: ảnh logo nặng hơn trước; ảnh ngoài khung vẫn tải lười.

**Dáng `large`:**
- Khối rộng từ 48rem: đúng 2 banner. Hẹp hơn: 1 banner và lộ một phần banner kế.
- Khung 3:1, ảnh phủ kín, bo góc theo theme, có khe giữa các banner, không viền, không đệm. Ảnh khác tỉ lệ 3:1 bị cắt mép.
- Chỉ có tên ⇒ tên nằm giữa khung nền `surface`. Editor thiếu cả ảnh lẫn tên ⇒ ô giữ chỗ 3:1.
- Số hàng, liên kết, mũi tên, phím, tự trượt, giảm chuyển động: như dáng logo. Primitive `Carousel` thêm bề rộng ô và khe.
- Không lấy nút "×" trên banner của ảnh tham chiếu. Nền màu phía sau dùng ô "Màu nền" có sẵn.

**Tên và mô tả:** "Dải logo" → "Dải logo, banner"; `description` nói thêm trường hợp banner khuyến mãi.

**Fixture thêm:** `large`, `largeTwoRows`, `largeSingle`, `largeNoImage`; ảnh banner từ kho ảnh mẫu, không lấy ảnh tham chiếu.

**Ảnh hưởng:** dáng logo không đổi bố cục; không đổi OpenAPI, không đổi code backend.

### Khác biến thể đã có ở đâu
- Gần nhất: [`Gallery02`](../../packages/builder-components/src/gallery/Gallery02.tsx#L17), băng ảnh cuộn ngang. Ảnh của Thư viện ảnh bị [cắt vuông](../../packages/builder-components/registry/gallery.manifest.ts#L68) nên logo nằm ngang mất chữ; ảnh không có liên kết; chỉ 1 hàng, không mũi tên, không tự chạy. Đổi cỡ cắt của ô ảnh đã phát hành sẽ ảnh hưởng website đang chạy.
- [Lưới điểm nổi bật](../../packages/builder-components/registry/feature-grid.manifest.ts#L90): có liên kết nhưng ảnh cắt 4:3 và là lưới đứng yên.

### Prop (type mới nên tất cả đều mới)
| Prop | kind | Ghi chú |
|---|---|---|
| `heading` "Tiêu đề" | `text` | tối đa 120 ký tự, được để trống |
| `intro` "Mô tả ngắn" | `richText` (profile `inline`) | tối đa 300 ký tự, được để trống |
| `items` "Danh sách logo" | `list` | tối thiểu 1, **không đặt tối đa** ("không giới hạn hình") |
| `items[].image` "Logo" | `image` | preset `320x96,inside` (thu nhỏ, không cắt); không chọn tiêu điểm |
| `items[].name` "Tên" | `text` | tối đa 80 ký tự; làm chữ thay ảnh (alt), và hiện thành chữ khi chưa có ảnh |
| `items[].link` "Liên kết" | `link` | trang, trang hệ thống, địa chỉ ngoài, neo trong trang; được để trống |
| `rows` "Số hàng" | `select` | `1` = 1 hàng, `2` = 2 hàng; mặc định **1** |
| `autoplay` "Tự trượt" | `boolean` | mặc định **tắt** |
| `background`, `paddingY`, `maxWidth` | khung chung | như mọi khối; bề rộng mặc định `xl` |

"Icon/image" trong phần 1 được hiểu là **một ô ảnh** (shop tải logo hoặc hình biểu tượng của họ), không thêm ô chọn biểu tượng có sẵn (lucide).

### Primitive dùng
- `BlockShell` (qua `shellOf`), `BlockHeader` (tiêu đề + mô tả, căn trái), `Media` (`ratio="fill"`, `fit="contain"`, preset `320x96,inside` — giá trị này phải trùng manifest, không máy nào giữ).
- **`Carousel` — primitive mới**, chưa có trong code. Làm theo WEBSITE-012 T6 (#133): dải trượt, mũi tên, chấm, phím, tự chạy. Dải logo bật mũi tên và **tắt chấm** (quá nhiều chấm khi nhiều logo). Primitive nhận thêm số hàng và độ rộng ô, và có nút tạm dừng khi tự chạy.
- Không dùng `Grid` (lưới đứng yên) và `Card` (đệm và kiểu thẻ quá dày cho ô logo).

### Bố cục
- Tiêu đề và mô tả góc trái. Dưới là các ô cùng cỡ, viền mảnh chung cạnh, logo nằm giữa ô, giữ nguyên tỉ lệ, có khoảng đệm quanh.
- Ô nền màu `surface` của theme, dù khối đặt màu nền gì.
- Số cột nhìn thấy theo **bề rộng khối** (cột cuối lộ một phần để biết còn nữa):

| Bề rộng khối | Cột nhìn thấy |
|---|---|
| hẹp (dưới 36rem, điện thoại) | khoảng 2,3 |
| từ 36rem (`@xl`) | khoảng 4,3 |
| từ 48rem (`@3xl`) | khoảng 5,3 |
| từ 64rem (`@5xl`) | khoảng 6,5 |

- **2 hàng:** logo xếp theo cột (trên, dưới, rồi sang cột kế), đúng thứ tự khi đọc bằng bàn phím. Lẻ số thì cột cuối có 1 ô. Shop chọn 2 hàng thì luôn 2 hàng khi có từ 2 logo.
- **Ít logo** (không tràn bề ngang): xếp từ trái, không mũi tên, không tự trượt.

### Hành vi
- **Chưa có JS (SSR):** dải cuộn ngang có scroll-snap, vuốt và bấm logo được. Không có mũi tên.
- **Sau hydrate:** mũi tên hai bên, mỗi lần trượt một màn; mũi tên mờ và khoá ở đầu/cuối. Bật "Tự trượt": 4 giây một lần, tới cuối quay về đầu; dừng khi di chuột, focus vào khối, hoặc tab ẩn; có nút tạm dừng/chạy (điện thoại không có di chuột).
- **Giảm chuyển động (`prefers-reduced-motion`):** không tự trượt (không hiện nút tạm dừng); bấm mũi tên thì nhảy ngay, không lướt.
- **Bàn phím:** ←/→ trượt dải; mũi tên và nút tạm dừng là nút thật; focus thấy được; không bẫy focus.

### Thiếu dữ liệu thì sao
| Prop trống | Site đang chạy | Editor |
|---|---|---|
| `items` trống, hoặc không logo nào có ảnh hay tên | không vẽ cả khối, kể cả khi có tiêu đề | giữ tiêu đề đã gõ, hiện khung gợi ý "Dải logo — thêm nội dung ở bảng bên phải" |
| một mục không ảnh, có tên | ô hiện tên bằng chữ | như site |
| một mục không ảnh, không tên | bỏ mục (kể cả khi có liên kết) | ô giữ chỗ ảnh |
| `name` trống, có ảnh | dùng chữ thay ảnh đã lưu trong thư viện của shop (nếu có) | như site |
| `link` trống | ô chỉ hiển thị, không bấm được | như site |
| liên kết tới trang đã xoá hoặc chưa có | link `#`, như các khối khác | như site |
| `heading`, `intro` trống | chỉ có dải logo | như site |

### Truy cập (a11y)
- Tiêu đề khối là `h2`. Dải là vùng có nhãn = tiêu đề khối (trống thì "Dải logo"), mỗi ô là một nhóm.
- Liên kết mang tên của logo (chữ thay ảnh). Không có cả tên lẫn chữ thay ảnh ⇒ nhãn "Liên kết {số thứ tự}".
- Liên kết mở cùng tab, như nút ở các khối khác.
- Đo tương phản chữ tên, mũi tên trên `elegant`, `modern`, theme a/b. **Giới hạn:** logo màu tối trên theme có `surface` tối sẽ khó thấy; khối không đổi màu logo của shop.

### Ca fixture (lab)
`default` (khoảng 16 logo, 2 hàng, có tên và liên kết) · `oneRow` · `autoplay` · `few` (3 logo, không mũi tên) · `single` · `noImage` (vài mục chỉ có tên) · `longText` (tiêu đề, mô tả, tên dài, có dấu) · `many` (40 logo) · `empty`.
Ảnh: hình từ [`apps/image_template`](../../apps/image_template/INDEX.md) (một bộ, không lấy mục "Logo và dấu xác nhận") và vài logo chữ ngang do vsite tự đặt tên, để thấy không bị cắt.

### Ảnh hưởng site đang chạy
- Registry chỉ thêm một type mới. Không đổi markup khối nào đang có (Thư viện ảnh giữ nguyên).
- Không đổi OpenAPI, không đổi code backend; backend đọc schema sinh từ manifest.
- Test viết tay phải thêm `LogoStrip`: `tests/manifests.test.ts`, `tests/op-rules.test.ts` (2 chỗ), `tests/public-exports.test.ts`, `src/theme-vars.node.test.tsx` (nếu đếm số biến thể), `src/fixtures.ts`.
- Phần trượt đúng ra thuộc WEBSITE-012 S1, mà plan đó đặt S1 sau [cổng mắt S1 của WEBSITE-011](../tasks/WEBSITE-011/gate-s1.md), **đang chờ duyệt**. Làm trước nghĩa là: nếu cổng đó đổi cách làm phong cách thì dải logo phải sửa theo.

---

## 3. Người duyệt

Thay `CHƯA DUYỆT` bằng `đạt · {YYYY-MM-DD}` hoặc `sửa: {ghi chú} · {YYYY-MM-DD}`. Duyệt qua chat thì agent chép nguyên văn lời bạn vào đây.
Spec đổi sau khi đạt ⇒ dòng Spec quay về `CHƯA DUYỆT`.

- **Spec:** đạt · 2026-12-31 (qua chat: "ok. duyệt"; phần "Bổ sung: cỡ hình lớn" qua chat: "ok duyệt")
- **Cổng mắt (bước 6):** đạt · 2026-12-31 (qua chat: "ok, đã review và duyệt component mới")
