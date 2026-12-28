# Phiếu: {tên}

> Sao chép file này thành `Docs/component-refs/{tên}.md`. Quy trình: [README](README.md). Chỉ điền phần 1; phần 2 do agent viết; phần 3 do bạn duyệt.

## 1. Người điền

- **Tên gọi:** {tên ngắn, chữ thường, gạch ngang}
- **Nguồn (link):** {url trang tham chiếu}
- **Ảnh desktop:** `C:\WorkSpace\MyProject\References\{tên}\{tên}__1440.png` (ngoài repo, không commit)
- **Ảnh mobile:** `C:\WorkSpace\MyProject\References\{tên}\{tên}__375.png`
  (tên do `shoot-url.mjs` đặt; ảnh bạn tự chụp đặt tên gì cũng được, miễn ghi đúng đường dẫn ở đây)
- **Thích điểm gì:** {bố cục, nhịp, cách ảnh đi với chữ...} (bắt buộc)
- **Bỏ gì / không lấy:** {thứ không muốn mang sang} (bắt buộc)
- **Hiệu ứng (tả bằng lời):** {ví dụ: ảnh trượt ngang, chấm chỉ trang; hoặc "không có"}
- **Ngành dùng:** {spa, salon, phòng khám...}
- **Nội dung shop sẽ nhập:** {tiêu đề, mấy ảnh, mấy mục, có nút/link không}

---

## 2. Agent viết (Spec)

### Khối và biến thể
- **Component `type`:** {đã có hay mới}
- **Key biến thể:** {vd `Gallery03`} · **label:** {tên hiển thị}
- **`description`** (#122, 1–2 câu tiếng Việt): "Dùng khi… Không dùng khi… (chọn {biến thể khác})."
- **`usesProps`:** {prop biến thể dùng} · **`requiresProps`:** {prop bắt buộc}

### Khác biến thể đã có ở đâu
{Biến thể gần nhất (link file:dòng); vì sao prop hoặc tổ hợp prop đã có (căn lề, bề rộng, bỏ ảnh…) không ra được bố cục này.
Ra được thì ghi "Đã có — dùng {biến thể} + {giá trị}" và không viết tiếp các mục dưới.}

### Prop mới (nếu có)
| Prop | kind | Ghi chú |
|---|---|---|
| {key} | {1 trong 12 PropKind} | {nullable? mặc định?} |

12 PropKind (`packages/builder-components/meta/prop-kinds.ts`): `text`, `richText`, `number`, `boolean`, `select`, `color`,
`image`, `icon`, `link`, `list`, `group`, `binding`. Prop `image` chọn preset trong
[`config/image-presets.json`](../../config/image-presets.json) (khoá dạng `1600x900,cover`); không tự đặt kích thước.

### Primitive dùng
Lấy từ `packages/builder-components/src/primitives/`: `BlockShell`, `Container`, `Stack`, `Grid`, `Eyebrow`, `Heading`,
`RichText`, `Text`, `BlockHeader`, `Button`, `ButtonGroup`, `Card`, `Media`, `Overlay`, `Badge`, `ChromeShell`
(danh sách đầy đủ ở `index.ts`). Ghi rõ primitive nào ghép thế nào; thiếu primitive thì nói rõ vì sao.

### Bố cục
{Theo container query `@xl:`/`@3xl:`/`@5xl:` qua `Grid`; **không** `sm:`/`md:`/`lg:`. Tả từng độ rộng: hẹp / vừa / rộng.}

### Hành vi
- **Chưa có JS (SSR):** {phải xem được, vd dải cuộn có scroll-snap}
- **Sau hydrate:** {nút, chấm, tự chạy...; hook chỉ nằm trong primitive, khối không tự `useEffect`}
- **Giảm chuyển động (`prefers-reduced-motion`):** {không tự chạy, không 3D}
- **Bàn phím:** {←/→, focus thấy được, không bẫy focus}

### Thiếu dữ liệu thì sao
| Prop trống | Site đang chạy | Editor |
|---|---|---|
| {vd `image`} | {vd không render ảnh, chỉ còn cột chữ} | {vd ô giữ chỗ ảnh, bố cục giữ nguyên} |
| {khối lấy dữ liệu qua `binding`: từng trường có thể trống, vd dịch vụ không mô tả / không ảnh / không trang chi tiết} | {…} | {…, kể cả mục `Draft`} |

### Truy cập (a11y)
{vai trò/nhãn, thứ tự đọc, alt ảnh, tương phản trên cả 2 phong cách}

### Ca fixture (lab)
{danh sách ca: đầy đủ, tối thiểu, nội dung dài, thiếu ảnh, 1 mục, nhiều mục...}

### Ảnh hưởng site đang chạy
{Registry chỉ thêm? Có đổi markup khối đã có không? Nếu có: liệt kê, kèm `registry-diff.md`.}

---

## 3. Người duyệt

Thay `CHƯA DUYỆT` bằng `đạt · {YYYY-MM-DD}` hoặc `sửa: {ghi chú} · {YYYY-MM-DD}`. Duyệt qua chat thì agent chép nguyên văn lời bạn vào đây.
Spec đổi sau khi đạt ⇒ dòng Spec quay về `CHƯA DUYỆT`.

- **Spec:** CHƯA DUYỆT
- **Cổng mắt (bước 6):** CHƯA DUYỆT
