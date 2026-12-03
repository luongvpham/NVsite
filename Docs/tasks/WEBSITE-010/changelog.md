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
- Test: `block-shell.node.test.tsx` (35 ca: mặc định, từng giá trị, R3 kể cả `__proto__`/`constructor`, R2 lồng 1–2 cấp,
  media/tone/minHeight) + `primitives.node.test.tsx` (43 ca) + 1 ca `public-exports`. Toàn package 955 xanh.
- Kiểm thêm (ngoài test, script tạm): compile mọi chuỗi class trong `src/primitives/*.tsx` bằng `tailwindcss` 4.3.3 +
  cầu nối T1 ⇒ mọi class đều sinh rule (`wrap-anywhere`, `aspect-4/3`, `bg-linear-to-t`, `max-w-(--vs-content-xl)`…).
- Chi tiết tự chọn (không có trong plan): `Media` thêm `ratio: 'fill'` (lớp nền ảnh của `BlockShell`); `BlockShell` thêm
  prop `bleed` theo plan nhưng chỉ có hiệu lực khi bề rộng là `full`; `minHeight="hero"` = `min-h-100` (400px như Hero01 cũ);
  type props của primitive `RichText` đặt tên `RichTextPrimitiveProps` (trùng `RichTextProps` sinh từ manifest).
