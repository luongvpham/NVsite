# WEBSITE-010 — Changelog

> **ĐANG LÀM — task CHƯA xong.** File mở từ lúc lập plan vì `brief.md` có mặt thì `check:docs` đòi `changelog.md`
> (`tools/docs/check-docs.mjs`, luật `task-changelog`). Task chỉ xong khi T8 viết mục tổng kết và gỡ banner này.

## Lập plan — 2026-12-03

- Nhánh `feature/WEBSITE-010` tách từ `master` @ `991d73c` (WEBSITE-009 đã merge).
- Viết `plan.md`, `data-needs.md`, `brief.md` từ plan nguồn đã duyệt
  (`C:\Users\phamv\.claude\plans\ng-r-i-nh-ethereal-flame.md`), khảo sát lại code trên master mới.
- Người chốt Q1–Q3 (nền trống = trong suốt; `maxWidth` `md|lg|xl|full`; `paddingY` `none|sm|md|lg`).
- Cấp #124–#127 ở `DesignIdeal/DECISIONS.md` (📐 thiết kế, người chốt).
- Người duyệt plan.md 2026-12-03 (A1–A14 theo đề xuất).
- **Ma sát quy trình:** `check:docs` coi `brief.md` = "đã qua Gate 1" nên buộc mở changelog ngay lúc lập plan.

## S0 — Nền + Registry (2026-12-03)

### T1 — Cầu nối theme ↔ Tailwind (#125)

- `packages/theme-engine/src/tailwind.css`: `@theme inline` ánh xạ 7 màu (`--color-vs-*`), font heading/body, `--radius-vs`,
  `--shadow-vs`, thang chữ `--text-vs-{display,h1,h2,h3,body,small}` (co theo `cqi`, nhân `--vs-font-scale`, kèm
  `--line-height` ≥ 1.15); token khung `--vs-gutter`, `--vs-content-{md,lg,xl}`, `--vs-stack-{sm,md,lg}` là hằng ở `:root`.
- `tailwind-css.test.ts`: (a)–(d) đọc file CSS so với `config/theme-tokens.json` + `defaultThemeVars`; (e) compile thật bằng
  `compile()` của `tailwindcss` 4.3.3 (API ổn định, không cần phương án dự phòng build portal) ⇒ `bg-vs-primary`,
  `text-vs-h2`, `rounded-vs`, `shadow-vs`, `font-vs-heading`, `@container`, `@3xl:grid-cols-3` đều ra rule.
- theme-engine thêm devDep `tailwindcss@^4.3.3` (cho ca e) và `@types/node@^26.4.1` (test đọc file; cùng version `apps/web`).
- `@import` cầu nối vào `apps/web` + `apps/portal` `app.css` (sau `@import 'tailwindcss'`). Hai app build xanh; CSS portal có
  `--vs-content-xl`.

### T2 — Primitives (#124, #125)

- `builder-components` thêm dep `class-variance-authority@^0.7.1`, `clsx@^2.1.1` (cùng version `packages/ui`).
- `src/primitives/`: `cx` (= `clsx` thuần, R7), `shell-values` (`PADDING_Y`, `MAX_WIDTH_CLASS` — const object + union;
  `asPaddingY`/`asMaxWidth`/`asBackground` trả `undefined` cho giá trị lạ, R3), `ShellContext`, `BlockShell`, `Container`,
  `Stack`, `Grid`, `Heading`/`Text`/`RichText`/`Eyebrow`, `BlockHeader`, `Button`/`ButtonGroup` (cva), `Card`, `Media`,
  `Overlay`, `Badge`, `ChromeShell`. Export qua `src/index.ts` (`export * from './primitives'`).
- `BlockShell`: gốc có `data-vs-shell`, `data-vs-depth`, `@container/block`, `isolate`; `padding-block` inline theo
  `--vs-section-gap`; nền chỉ khi key màu hợp lệ (`colorVar`, inline). Lồng (depth ≥ 1): `paddingY` trống ⇒ `none`,
  `maxWidth` trống ⇒ `full`, gutter chỉ khi có nền/media, có nền mà `paddingY` trống ⇒ `sm` (A3).
- Test: `block-shell.node.test.tsx` + `primitives.node.test.tsx` (78 ca: mặc định, từng giá trị, R3 kể cả
  `__proto__`/`constructor`, R2 lồng 1–2 cấp, media/tone/minHeight, Grid/Button/Media/BlockHeader/Overlay…) + 1 ca
  `public-exports`. Toàn package 955 xanh.
- Kiểm thêm (ngoài test, script tạm): compile mọi chuỗi class trong `src/primitives/*.tsx` bằng `tailwindcss` 4.3.3 +
  cầu nối T1 ⇒ mọi class đều sinh rule (`wrap-anywhere`, `aspect-4/3`, `bg-linear-to-t`, `max-w-(--vs-content-xl)`…).
- Chi tiết tự chọn (không có trong plan): `Media` thêm `ratio: 'fill'` (lớp nền ảnh của `BlockShell`); `BlockShell` thêm
  prop `bleed` theo plan nhưng chỉ có hiệu lực khi bề rộng là `full`; `minHeight="hero"` = `min-h-100` (400px như Hero01 cũ);
  type props của primitive `RichText` đặt tên `RichTextPrimitiveProps` (trùng `RichTextProps` sinh từ manifest).

### T3 — Prop khung trong Registry (#124) → Gate 1

- `meta/shell-props.ts`: `SHELL_PROP_NAMES`, `SHELL_GROUP = 'Khung'`, `shellProps({ maxWidthDefault })`. 13 manifest spread
  `...shellProps(...)` (Hero, CtaBand `full`; còn lại `xl`) và thêm 3 tên vào `usesProps` (trừ `Section02` không `maxWidth`).
  Section thay 3 prop viết tay bằng `shellProps()`: thêm option `none`/`md`, `md`/`full`; group `Hiển thị` → `Khung`; bỏ
  `default: 'background'`.
- `pnpm gen:registry` (check-additive) xanh → `pnpm registry:lock` (38 mục mới, 0 xoá). Chi tiết: [`registry-diff.md`](registry-diff.md).
- Test: `meta/shell-props.test.ts` (mới); fixture `tests/fixtures/tree/valid-shell-props.json` (mới, FE + BE cùng đọc; README
  thêm dòng, đồng thời sửa dòng `valid-link-urls` bị lặp và thêm dòng `valid-c1-blocks` còn thiếu); ca prop khung trong
  `tests/schema-equivalence.test.ts` và `backend/tests/ComponentSchemaTests/PropsSchemaEquivalenceTests.cs`
  (`ShellProps_ValidateLikeZod`, 13 type × 9 ca). Thấy đỏ trước: FE 2 test file đỏ, BE 52 ca đỏ.
- **Lỗi harness gặp khi làm:** manifest giờ có import chạy thật (`../meta/shell-props`, trước đây chỉ `import type`), nên
  các test đột biến chép `registry/` ra thư mục tạm (`tests/gen-registry.test.ts` ×2, `tests/icon-set.test.ts`) gãy với
  `Cannot find module '../meta/shell-props'` (15 ca đỏ). Sửa gốc: bản sao chép thêm `meta/` cạnh `registry/` như cấu trúc
  repo. `meta/shell-props.ts` chỉ `import type` nên chạy được ngoài repo.
- Kết quả: builder-components 1010 passed / 2 skipped; typecheck + lint xanh; portal 466 passed; BE ComponentSchemaTests
  177 passed; IntegrationTests `PageTreeValidatorTests` 117 passed (fixture mới có trong cả hai theory).
- **Gate 1:** người duyệt `registry-diff.md` ngày 2026-12-03, không đổi gì. Kết thúc S0; S1 (T4–T8) mở ở session riêng.
