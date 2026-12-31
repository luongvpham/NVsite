# WEBSITE-013 — Diff Registry (Gate 1) · khối Dải logo

## Đề xuất (chưa sinh)

> Viết 2026-12-31 theo Spec ở [`trade-mark.md`](../../component-refs/trade-mark.md). **Chờ người duyệt** — chưa sửa manifest, chưa chạy `gen:registry`.

### Manifest mới `registry/logo-strip.manifest.ts`

- `type: 'LogoStrip'` · `category: 'Content'` · `label: 'Dải logo'` · `icon: 'GalleryHorizontal'` · `since: '1.0.0'`
- `description`: "Dùng để trưng logo thương hiệu, đối tác hoặc chứng nhận, mỗi logo có thể gắn liên kết. Không dùng để khoe ảnh không gian hay sản phẩm; hãy dùng Thư viện ảnh."
- `acceptsChildren: false` · `allowedChildTypes: null` · `allowedInPageKinds: ['Composable']` · `maxPerPage: null`
- `aiSummary: 'Dải logo: {{heading}}'`

| Biến thể | Giá trị |
|---|---|
| key · label | `LogoStrip01` · "Lưới logo trượt ngang" |
| `description` | "Dùng khi muốn trưng nhiều logo thương hiệu, đối tác hoặc chứng nhận, mỗi logo bấm vào được, mà không chiếm nhiều chiều cao trang. Không dùng khi là ảnh chụp không gian hay sản phẩm cần xem rõ (chọn Thư viện ảnh)." |
| `preview` · `since` | `logo-strip/ls01.webp` · `1.0.0` |
| `usesProps` | `heading`, `intro`, `items`, `rows`, `autoplay`, `background`, `paddingY`, `maxWidth` |
| `requiresProps` | `items` |

| Prop | Kind | Chi tiết | Nhóm · thứ tự |
|---|---|---|---|
| `heading` | `text` | `maxLength: 120`, một dòng | Nội dung · 1 |
| `intro` | `richText` | `profile: 'inline'`, `maxLength: 300` | Nội dung · 2 |
| `items` | `list` | `itemLabel: 'Logo'`, `minItems: 1`, không `maxItems` | Nội dung · 3 |
| `items[].image` | `image` | `preset: '320x96,inside'` | _ · 1 |
| `items[].name` | `text` | `maxLength: 80`, một dòng | _ · 2 |
| `items[].link` | `link` | `allowKinds: ['page','systemPage','external','anchor']` | _ · 3 |
| `rows` | `select` | `'1'` "1 hàng", `'2'` "2 hàng"; `default: '1'` | Hiển thị · 1 |
| `autoplay` | `boolean` | `default: false`, nhãn "Tự trượt" | Hiển thị · 2 |
| `background`, `paddingY`, `maxWidth` | — | `...shellProps({ maxWidthDefault: 'xl' })` | Khung |

Mọi prop `editableInSystemPage: false`, `since: '1.0.0'`.

### Vì sao là "chỉ thêm"

- Một type mới, một biến thể mới, prop của riêng type đó.
- Không sửa, không xoá prop, kind, option, `requiresProps` của bất kỳ biến thể đã phát hành.
- Không thêm PropKind, không thêm preset ảnh (`320x96,inside` đã có trong [`image-presets.json`](../../../config/image-presets.json)).
- Không chạm OpenAPI, không đổi code backend.
- Không đặt `maxItems`: thêm giới hạn về sau sẽ là đổi phá vỡ, nên cần quyết ngay ở cổng này.

## Đã sinh

> 2026-12-31, sau khi Spec "đạt". `pnpm gen:registry` (gồm `check-additive`) xanh, 14 manifest; `pnpm registry:lock` thêm đúng 1 mục.

| Type | Thay đổi trong `registry.lock.json` |
|---|---|
| LogoStrip | `+` cả type: `LogoStrip01` (`requiresProps: [items]`), 5 prop nội dung/hiển thị, 3 prop khung. `items` có `minItems: 1`, không `maxItems` |

75 dòng thêm, 0 dòng xoá. Khớp phần đề xuất.

Danh sách viết tay đã thêm `LogoStrip`: `src/manifests.ts`, `src/fixtures.ts`, `meta/shell-props.test.ts`, `tests/manifests.test.ts`,
`tests/op-rules.test.ts`, `tests/public-exports.test.ts`, `tests/schema-equivalence.test.ts`, và phía BE `PropsSchemaEquivalenceTests.cs`.
