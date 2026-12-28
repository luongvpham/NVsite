# Phiếu: square-high-light

> Quy trình: [README](README.md). Chỉ điền phần 1; phần 2 do agent viết; phần 3 do bạn duyệt.

## 1. Người điền

- **Tên gọi:** square-high-light
- **Nguồn (link):** {url trang tham chiếu}
- **Ảnh desktop:** `C:\WorkSpace\MyProject\References\square-high-light\desktop.png` (ngoài repo, không commit)
- **Ảnh mobile:** `C:\WorkSpace\MyProject\References\square-high-light\mobile.png`
- **Thích điểm gì:** "Hình nhô khỏi mép thẻ, Thẻ nền màu nhạt, bo góc, Thẻ nổi bóng khi trỏ vào, Tiêu đề, kẻ ngang, mô tả"
- **Bỏ gì / không lấy:** "Không bỏ gì" (hình minh hoạ và câu chữ gốc không chép)
- **Hiệu ứng (tả bằng lời):** thẻ nổi bóng khi trỏ chuột vào
- **Ngành dùng:** spa, salon, phòng khám
- **Nội dung shop sẽ nhập:** mỗi thẻ một ảnh, tiêu đề, mô tả

---

## 2. Agent viết (Spec)

Task: **WEBSITE-014** · đề xuất đổi Registry: [`registry-diff.md`](../tasks/WEBSITE-014/registry-diff.md).

Người đã chốt trong chat (2026-12-28): làm biến thể `FeatureGrid03`; ảnh tròn; ghi vào WEBSITE-014.

### Khối và biến thể
- **Component `type`:** `FeatureGrid` (đã có).
- **Key biến thể:** `FeatureGrid03` · **label:** Thẻ ảnh tròn nổi
- **`description`** (#122): "Dùng khi mỗi điểm có một ảnh hoặc hình vẽ nhỏ, chủ thể nằm giữa, và muốn các thẻ nổi bật với ảnh tròn nhô lên mép trên. Không dùng khi khách cần xem rõ cả bức ảnh (chọn FeatureGrid02)."
- **`usesProps`:** `heading`, `intro`, `columns`, `items`, `background`, `paddingY`, `maxWidth` (y như hai biến thể cũ) · **`requiresProps`:** `items`

Trong thẻ, từ trên xuống: ảnh tròn đè lên mép trên (một nửa ở ngoài thẻ), tiêu đề căn giữa, đường kẻ mảnh, mô tả căn trái.
Thẻ nền nhạt, bo góc; trỏ chuột vào thì đổ bóng đậm hơn. Tiêu đề và lời giới thiệu **của cả khối** căn giữa như ảnh tham chiếu.

### Khác biến thể đã có ở đâu
Gần nhất là [FeatureGrid02](../../packages/builder-components/src/feature-grid/FeatureGrid02.tsx): cùng ảnh, tiêu đề, mô tả,
nhưng ảnh chữ nhật nằm trọn trong thẻ, mọi chữ căn trái, không đường kẻ, bóng không đổi khi trỏ vào. Không tổ hợp ô nhập nào
(`columns`, nền, khoảng cách, bề rộng) ra được bố cục mới. Loại khối mới không cần vì nội dung shop nhập giống hệt.

### Prop mới (nếu có)
Không có. Ô `icon` của mỗi thẻ bị bỏ qua (như FeatureGrid02); ô `link` vẫn dùng được (tiêu đề thành liên kết).

### Primitive dùng
`BlockShell`, `BlockHeader` (`align="center"`), `Grid`, `Card`, `Media`, `Heading`, `RichText`. Phải **thêm hai lựa chọn** vào
primitive, mặc định tắt nên khối đang chạy không đổi:
- `Media`: thêm tỉ lệ `circle` (khung vuông bo tròn hết cỡ). [Hiện](../../packages/builder-components/src/primitives/media.tsx#L11)
  chưa có dáng tròn.
- `Card`: thêm `elevate` (đổ bóng khi trỏ vào hoặc khi bàn phím focus vào trong thẻ). [`interactive`](../../packages/builder-components/src/primitives/card.tsx#L47)
  hiện chỉ nhấc thẻ lên, không đổi bóng, và biến thể này không dùng nó.

[Khung chung FeatureGrid](../../packages/builder-components/src/feature-grid/feature-grid-block.tsx#L50) sẽ nhận thêm tuỳ chọn
cách vẽ thẻ và căn đầu khối; FeatureGrid01/02 giữ nguyên markup.

Ảnh: preset `800x600,cover`, khớp [manifest](../../packages/builder-components/registry/feature-grid.manifest.ts#L87). Ảnh tròn
rộng 8rem (128px) ở mọi độ rộng.

**Cắt ảnh:** lúc tải lên ảnh bị cắt về ngang 4:3, sau đó vòng tròn lấy phần vuông ở giữa. Ảnh chụp có chủ thể ở giữa thì ổn.
Hình vẽ sát mép hoặc ảnh dọc sẽ mất phần rìa. Đổi preset là đổi prop đã phát hành nên không làm.

### Bố cục
- **Hẹp (375):** một cột; mỗi thẻ chừa 4rem phía trên cho nửa ảnh nhô ra.
- **Vừa (từ `@xl:`):** 2 cột.
- **Rộng:** theo ô "Số cột": 3 cột từ `@3xl:`, 4 cột từ `@5xl:`; mặc định 3.
- Các thẻ cùng hàng cao bằng nhau, mép trên thẳng hàng, kể cả khi có thẻ thiếu ảnh.

### Hành vi
- **Chưa có JS (SSR):** thấy đầy đủ; bóng khi trỏ là CSS thuần.
- **Sau hydrate:** không áp dụng — khối tĩnh.
- **Giảm chuyển động:** bóng đổi tức thì, không chuyển dần.
- **Bàn phím:** chỉ có liên kết ở tiêu đề (nếu shop đặt); focus vào đó thì thẻ cũng đổ bóng.
- **Điện thoại:** không có con trỏ nên không có bóng nổi; thẻ giữ dáng thường.

### Màu và phong cách
Màu nền, viền, bóng thường và bo góc **đi theo giao diện của shop**, không cố định xanh nhạt. Nền thẻ là màu `surface`:
phong cách `elegant` cho nền be không viền; `modern` và giao diện cũ có thể thêm viền mảnh, nền nhạt hơn ảnh tham chiếu.
Bóng khi trỏ vào thì có ở mọi phong cách, kể cả phong cách thẻ phẳng.

### Thiếu dữ liệu thì sao
| Prop trống | Site đang chạy | Editor |
|---|---|---|
| `items` trống | không render khối | khung gợi ý; tiêu đề/giới thiệu đã gõ vẫn hiện |
| `heading`, `intro` | bỏ phần đầu khối | như site |
| ảnh của một thẻ | thẻ chỉ có chữ; vẫn thẳng hàng với thẻ có ảnh | như site, không vẽ ô giữ chỗ (giống FeatureGrid02) |
| ảnh của mọi thẻ | thẻ thường, không chừa khoảng trống phía trên | như site |
| tiêu đề của một thẻ | bỏ cả thẻ | thẻ hiện "Chưa có tiêu đề" |
| mô tả | không có đường kẻ và mô tả | như site |
| `link` | tiêu đề là chữ thường | như site |

### Truy cập (a11y)
Tiêu đề khối `h2`, tiêu đề thẻ `h3`, mỗi thẻ là `article`. Thứ tự đọc: ảnh, tiêu đề, mô tả, đúng thứ tự nhìn. `alt` lấy của ảnh,
thiếu thì dùng tiêu đề thẻ. Đường kẻ là trang trí (`aria-hidden`). Tương phản chữ kiểm lại trên cả hai phong cách khi chụp lab.

### Ca fixture (lab)
Dùng lại 8 ca sẵn có của FeatureGrid (`default`, `longText`, `noSpaces`, `diacritics`, `noImage`, `empty`, `one`, `many`);
không thêm ca. Trường hợp thẻ có ảnh lẫn thẻ không ảnh kiểm bằng test.

### Ảnh hưởng site đang chạy
Registry chỉ thêm một biến thể. Khối đã có không đổi markup; test cũ của FeatureGrid01/02, `Card`, `Media` phải giữ xanh.
Sau duyệt phải cập nhật hai chỗ test viết tay: danh sách biến thể FeatureGrid ở `tests/gen-registry.test.ts` và số biến thể
"khối C1" (12 → 13) ở `src/theme-vars.node.test.tsx`.

Cổng mắt S1 của WEBSITE-011 chưa ghi "đạt"; nếu cổng đó đổi cách phong cách tác động lên thẻ/ảnh thì biến thể này có thể phải chỉnh.

---

## 3. Người duyệt

Thay `CHƯA DUYỆT` bằng `đạt · {YYYY-MM-DD}` hoặc `sửa: {ghi chú} · {YYYY-MM-DD}`. Duyệt qua chat thì agent chép nguyên văn lời bạn vào đây.
Spec đổi sau khi đạt ⇒ dòng Spec quay về `CHƯA DUYỆT`.

- **Spec:** đạt · 2026-12-29 (qua chat: "ok, duyệt")
- **Cổng mắt (bước 6):** CHƯA DUYỆT
