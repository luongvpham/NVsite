# WEBSITE-010 — Nhu cầu dữ liệu

> Task **không chạm OpenAPI** và không có endpoint mới. "Dữ liệu" ở đây là props trong Component Tree (Registry), biến
> theme và dữ liệu mẫu của lab. Khuôn theo `DesignIdeal/ai-agent-development-workflow.md` §3.

## 1. Editor Portal — bảng thuộc tính của mọi khối (13 type)

Nhóm mới **"Khung"** (group `Khung`) ở cuối Inspector của mọi khối, gồm 3 field. Tên, kiểu, tập giá trị **giống hệt nhau
ở cả 13 khối**, kể cả `Section` (#124).

| Field | Kind | Giá trị | Trống nghĩa là | Ghi chú |
|---|---|---|---|---|
| `background` | `color` (`allowCustom: false`) | key màu theme: `primary`, `secondary`, `background`, `surface`, `text`, `textMuted`, `border` | **Trong suốt**: thấy nền trang hoặc nền khối cha | Inspector thêm lựa chọn đầu "Theo nền trang" ⇒ xoá prop (`undefined`). Key lạ/cũ (`muted`, `foreground`) ⇒ coi như trống |
| `paddingY` | `select` | `none` (0) · `sm` (40%) · `md` (70%) · `lg` (100%) — tính theo `--vs-section-gap` của theme | `lg` khi khối ở gốc trang; `none` khi khối nằm trong khối khác | Giá trị lạ ⇒ như trống |
| `maxWidth` | `select` | `md` (768px) · `lg` (1024px) · `xl` (1280px) · `full` (tràn viền) | Hero, CtaBand: `full`; còn lại: `xl` | Section02 luôn `full`, không có field này (giữ `usesProps` cũ) |

- Không field nào vào `requiresProps` (additive, #43). `editableInSystemPage: false` như Section.
- Section hiện có `paddingY: sm|lg`, `maxWidth: lg|xl` ⇒ **chỉ thêm option** (`none`, `md`; `md`, `full`). Không xoá, không
  đổi kind. `default: 'background'` của `Section.background` bị bỏ (chỉ là tài liệu, codegen không đọc) để khớp "trống =
  trong suốt".
- Nhãn tiếng Việt (đề xuất): "Màu nền" · "Khoảng cách trên dưới" (Không / Hẹp / Vừa / Rộng) · "Bề rộng tối đa" (Hẹp 768px
  / 1024px / 1280px / Tràn viền).

## 2. Shop Site (`apps/web`) và canvas editor — dữ liệu mỗi khối cần để vẽ khung

| Nguồn | Dữ liệu | Dùng cho |
|---|---|---|
| Props của node | `background`, `paddingY`, `maxWidth` | `BlockShell` |
| Vị trí trong cây | độ lồng (khối gốc trang hay nằm trong `Section`) | `ShellContext` — khối lồng không chồng padding/gutter |
| Theme (CSS vars, `themeStyle`) | 7 màu, font heading/body, scale, radius, shadow, section gap | Utility `vs-*` (cầu nối Tailwind, #125) |
| Hằng CSS (không phải token shop) | `--vs-gutter`, `--vs-content-md/lg/xl`, `--vs-stack-sm/md/lg` | Container, Stack |
| `RenderContext` | `resolveImage`, `resolveUrl`, `editing` | `Media`, `Button`, khung gợi ý khi rỗng |

Toàn trang: `SiteLayout` (header/footer) dùng cùng `Container` mặc định (`xl` + gutter) để mép logo, menu, footer thẳng
với mép nội dung khối.

## 3. Lab (`apps/lab`) — dữ liệu mẫu

| Dữ liệu | Ở đâu | Ghi chú |
|---|---|---|
| Fixture mỗi component | `packages/builder-components/src/<comp>/<comp>.fixtures.ts` | Mỗi variant ≥1 ca. Hero, FeatureGrid đủ ca biên: mặc định, chữ rất dài, chuỗi dài không dấu cách, dấu tiếng Việt chồng (Ở Ặ Ỷ), thiếu ảnh, 0/1/nhiều item |
| Ảnh mẫu | `apps/lab/public/samples/*.svg` | `resolveImage` của lab trả ảnh mẫu theo tỉ lệ preset |
| 2 theme mẫu | `apps/lab/src/themes.ts` | Sáng / sans / radius `md` và tối / serif / radius `none`; đều là `ThemeTokens` hợp lệ |
| `resolveUrl` | mock | Luôn `#` |

## Câu hỏi mở — đã có quyết định

| # | Câu hỏi | Quyết định | Ai chốt |
|---|---|---|---|
| Q1 | `background` trống thì khối trông thế nào? | Trong suốt, mọi khối kể cả Section; Inspector có "Theo nền trang" | người, 2026-12-03 |
| Q2 | Tập giá trị `maxWidth`? | `md · lg · xl · full`; mặc định Hero/CtaBand `full`, còn lại `xl` | người, 2026-12-03 |
| Q3 | Tập giá trị `paddingY`? | `none · sm · md · lg` = 0/40/70/100% section gap; mặc định `lg` (gốc trang) | người, 2026-12-03 |
| Q4 | Khối lồng trong Section có padding/gutter riêng không? | Trống ⇒ không. Đặt `paddingY` tường minh ⇒ theo giá trị đó. Có `background` ⇒ thêm gutter + padding trong nhỏ để chữ không dính mép nền | agent-uỷ-quyền (plan §12 A3) |
| Q5 | BE có phải đổi gì không? | Không đổi code BE. BE đọc thẳng `generated/props-schemas.json` + `tree-rules.json` ([Vsite.Api.csproj:61-64](../../../backend/src/Vsite.Api/Vsite.Api.csproj#L61-L64)); chỉ thêm ca test tương đương schema | agent (đã đọc code xác nhận) |
