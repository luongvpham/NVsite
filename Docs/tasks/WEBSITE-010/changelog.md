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
