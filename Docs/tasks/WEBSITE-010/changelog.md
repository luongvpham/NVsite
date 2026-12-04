# WEBSITE-010 — Changelog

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

## S1 — Áp khung + lab (2026-12-03)

### T4 — Mọi khối bọc `BlockShell` (#124)

- 21 variant có gốc là `BlockShell` nhận 3 prop khung. Hero, CtaBand mặc định `full`; còn lại `xl`. Section01 =
  `BlockShell` (xoá `section/section-style.ts`), Section02 = `BlockShell maxWidth="full"` (bỏ qua `maxWidth`).
- Khối rỗng (R1): helper `src/shared/block-frame.tsx` — `shellOf(props)` lấy 3 prop khung, `EditorOnlyShell` = site `null`
  (không vỏ khung), editor đặt khung gợi ý **trong** `BlockShell`. Áp cho mọi nhánh rỗng (`EmptyBlockHint`, `GalleryEmpty`,
  `HintFrame` của ServiceGrid/ServiceHighlight).
- Bỏ padding/bề rộng gốc cũ: Section01 `px-6 max-w-4xl/6xl`, Section02 `px-6`, Hero02 `px-6`, Hero01 `px-6` ở khối chữ.
  CtaBand **giữ** `px-6 py-12` của dải màu: dải giờ là thẻ bên trong khung (nền `primary` của variant không phải prop
  `background` của khung), bỏ đi thì chữ dính mép màu.
- Hero01: ảnh nền chuyển từ `background-image` sang lớp media (`Media ratio="fill"`), lớp phủ đen vào lớp overlay,
  `tone="inverse"`, `minHeight="hero"`. Chữ/nút giữ nguyên (làm đẹp ở T6).
- Inspector `color-token`: lựa chọn đầu "Theo nền trang" (value `''` ⇒ `onChange(undefined)`).
- Fixtures (làm sớm từ T5 để test T4 có dữ liệu mặc định, không chép `CASES` lần hai): `src/<comp>/<comp>.fixtures.ts` ×13
  (ca `default` = `CASES` cũ) + `src/fixtures.ts` (`FIXTURES`, `fixturesFor`, `FIXTURE_BINDING_DATA`; không export từ
  `index.ts`, A14). `theme-vars.node.test.tsx` đọc từ đây; bỏ ca "đủ 21 variant" vì `Record<ComponentType, …>` buộc đủ type
  lúc typecheck và `shell-coverage` kiểm mọi key có `default`.
- Test mới: `src/shell-coverage.node.test.tsx` (mọi key: gốc `data-vs-shell` depth 0; Hero/CtaBand/Section02 không max-w,
  còn lại `xl`; 3 prop có hiệu lực; không còn `px-6`/`py-12`/`max-w-4xl|6xl` ở gốc; R1 site `''` + editor khung gợi ý trong
  vỏ cho 17 variant có nhánh rỗng), `builder-renderer/tests/shell-nesting.node.test.tsx` (R2 qua `RenderTree`), 2 ca
  Inspector. Thấy đỏ trước: 87 ca builder-components + 3 ca renderer.
- Guard `theme-vars`: "đọc biến `--vs-*`" nhận `var(--vs-…)` **hoặc** utility `bg|text|border|font|rounded|shadow…-vs`; loại
  `--vs-section-gap` khỏi phép khớp (mọi `BlockShell` đều có nó ⇒ ca sẽ luôn đúng, vô nghĩa). Ca Section đổi theo Q1: trống /
  `muted` / `foreground` ⇒ không `background-color`; padding là `padding-block`; bề rộng là `max-w-(--vs-content-*)`.
- Test đổi selector có chủ đích: `cta-band.test.tsx` (dải màu giờ là `[data-vs-container] > div`, gốc khung trong suốt);
  `builder-renderer/tests/renderTree.test.tsx` ×2 (ảnh Hero01 là `[data-vs-media] img`, không còn `background-image`).
- **Snapshot SSR** (`ssr-hydrate.node.test.tsx.snap`, 5 snapshot, cập nhật `-u`), từng chỗ đổi:
  - Section01: `<section style="background-color:var(--vs-color-background…);padding-top/bottom…"><div class="mx-auto px-6
    max-w-6xl">` → `<section data-vs-shell data-vs-depth="0" class="relative isolate @container/block"
    style="padding-block:…"><div data-vs-container class="mx-auto w-full max-w-(--vs-content-xl) px-(--vs-gutter)">` — nền
    trong suốt (Q1), rộng 1280px đúng nhãn (lưu ý 1 của Gate 1).
  - Hero01 (3 chỗ): `background-image` trên `<section>` → `<img>` trong lớp `data-vs-media`; khối chữ `max-w-xl px-6` →
    `max-w-xl` trong `Container` tràn viền có gutter. Trong `valid-home` Hero nằm trong Section01 ⇒ `data-vs-depth="1"`,
    không padding dọc riêng (R2).
  - 11 khối C1 trong `valid-c1-blocks` + RichText/Gallery/ServiceGrid ở các fixture khác: thêm vỏ `<section data-vs-shell …>`
    + `Container` quanh `<div>` gốc cũ, nội dung bên trong không đổi.
- Kết quả: `pnpm test` toàn monorepo xanh (builder-components 1132 + 2 skipped, renderer 49, portal 466 — chạy song song không
  timeout, web 282, builder-core 140, theme-engine 55, api-sdk 29, shared 10); lint + typecheck builder-components/renderer xanh.

### T5 — `apps/lab` + `shoot.mjs` (#126)

- App mới `apps/lab` (`@vsite/lab`): Vite 8 + React 19 + Tailwind 4 (cùng version `apps/portal`), `@import` cầu nối theme,
  `@source` builder-components/renderer. Hash route `src/route.ts` (`#/c/{Type}/{Variant}/{fixture}`, `#/all`, `#/site`;
  `theme`, `frame`, `editing`, `nested`, `shot`; giá trị lạ ⇒ mặc định). Render qua `RenderTree` thật, cây
  `{ root > node }` (`nested=1` ⇒ bọc `Section01`; Section được thêm một RichText con mẫu) + `LabRenderContext`
  (`resolveImage` ⇒ `/samples/{tỉ lệ gần nhất}[-light].svg`, `resolveUrl` ⇒ `#`, `bindingData` mẫu) + `themeStyle` của 2
  theme mẫu (`src/themes.ts`, parse qua `themeTokensSchema`). Khung `narrow` = cột 360px trong trang 1440px.
- Ảnh mẫu: `scripts/gen-samples.mjs` ⇒ `public/samples/` (5 tỉ lệ × tối/sáng, SVG tự vẽ, A9). `imageId` chứa `light` ⇒ bản sáng
  (đo chữ trắng trên ảnh, R8).
- `scripts/shoot.mjs`: dựng Vite bằng API, Playwright Chromium chụp `[data-lab-frame]` cho variant × fixture × khung × theme
  vào `.shots/` (gitignore); đo tràn ngang ở `<html>` + mọi `[data-vs-shell]`; gom console error/warning + lỗi trang; ghi
  `report.json` + `contact-sheet.html` (`scripts/contact-sheet.mjs`, ô đỏ khi lỗi). Cờ `--only`, `--frames`, `--themes`,
  `--editing`, `--nested`, `--site`. Thoát mã 1 khi có lỗi. Ép ảnh `loading="lazy"` tải hết trước khi chụp (không thì treo).
- Playwright **pin `1.65.1`** (devDep `apps/lab`; bản ≥ 2 tuần tuổi, không lấy 1.65.2 mới ra 2 ngày) +
  `playwright install chromium` (Chrome Headless Shell 159, A11).
- Fixtures ca biên (data-needs §3, A10): Hero `default` (thêm eyebrow, ảnh, `cta2`), `centered`, `longText`, `noSpaces`,
  `diacritics`, `noImage`, `lightImage` (`overlayOpacity: 0`); FeatureGrid `default`, `longText`, `noSpaces`, `diacritics`,
  `noImage`, `empty`, `one`, `many` (8 item, 4 cột). Test `src/fixtures.test.ts` (mọi key có `default`, type lạ ⇒ `undefined`,
  đủ ca biên, ca dấu chồng có Ở Ặ Ỷ, ca `noSpaces` có chuỗi ≥ 60 ký tự liền).
- Test lab: `src/route.test.ts` (parse/serialize, giá trị lạ, mã hoá hỏng, khứ hồi), `src/lab-context.test.ts` (mọi preset
  của `config/image-presets.json` ra ảnh mẫu có thật, bản sáng/tối, preset lạ). Thấy đỏ trước: route (module chưa có),
  lab-context (thiếu ảnh mẫu), fixtures (4 ca biên).
- Lint: block `apps/lab/**` cấm `@vsite/builder-core`, `@vsite/api-sdk` (thử bằng file dò tạm: trước khi thêm block không lỗi,
  sau đó 2 lỗi `no-restricted-imports`); `apps/lab/scripts/**/*.mjs` vào `ignores` như `packages/*/scripts`. `apps/lab/CLAUDE.md`
  + thêm vào `SCAN_ROOTS` của `check-docs.mjs`.
- Chạy thử `shoot.mjs --only Hero,FeatureGrid`: 240 ảnh, 24 ô đỏ — **đều là ca `noSpaces`** (tràn ngang thật: Hero ở 375px
  rộng 1262px, FeatureGrid ở `narrow` 937px). Đó là việc của T6. Đã mở ảnh Hero01 `default` 375 và Hero02 `longText` 375 để
  chắc chụp đúng (Hero02 ở 375px vẫn chia đôi, chữ bị ép cột hẹp — T6 sửa).
- **Lỗi có sẵn phát hiện (chưa sửa — cần người quyết):** lúc nạp trang trình duyệt in 23 cảnh báo Vite "Module
  `path`/`fs`/`url`/`source-map-js` has been externalized for browser compatibility". Nguồn: `sanitize-html` (dùng trong
  `src/sanitize-html.ts`, render ở client) kéo `postcss` vào bundle trình duyệt — portal và `apps/web` (hydrate) cũng chịu.
  Sửa gốc = đổi cách sanitize phía client (thư viện khác hoặc tách bản server/client) — chạm #67 (sanitize hai lớp), nhạy
  bảo mật nên không tự làm trong task này. `shoot.mjs` vẫn ghi các cảnh báo này vào `report.json` (`load`) và đếm trong
  contact sheet; chỉ cảnh báo khớp đúng mẫu "externalized for browser compatibility" mới không làm ô đỏ, cảnh báo lúc nạp
  khác vẫn là lỗi.
- Kết quả: lab lint + typecheck + test (20) + build xanh; builder-components 1138 passed / 2 skipped; `check:docs` xanh.

### T6 — Hero + FeatureGrid dựng lại bằng primitives

- Hero: `hero-content.tsx` (phần chữ chung: `Eyebrow` → `Heading level 1 size display` → `RichText inline` → `ButtonGroup`
  size `lg`, trong `Stack`); xoá `hero-parts.tsx`. Hero01 = `BlockShell` (`full`, `tone inverse`, `minHeight hero`, media
  `Media ratio=fill`, overlay `Overlay`), khối chữ có bóng chữ. Hero02 = `Grid` tự viết 1 cột → 2 cột từ `@3xl` (chỉ khi có
  ảnh hoặc đang editing — site thiếu ảnh chỉ còn cột chữ), ảnh `Media ratio 4/3`. Preset `1600x900,cover` giữ nguyên.
- FeatureGrid: `BlockHeader` + `Grid cols={2|3|4}` (container query `@xl/@3xl/@5xl`, R5) + `Card as=article` + `Heading
  level 3` + `RichText inline small muted`. FeatureGrid01 icon `text-vs-primary`; FeatureGrid02 ảnh `Media ratio 4/3` (thiếu
  ảnh ⇒ thẻ chỉ có chữ, kể cả editor; `alt` thiếu ⇒ tiêu đề thẻ như cũ).
- `Overlay` (primitive): scrim cố định phủ cả khối `from-black/70 via-black/50 to-black/45` (trước: `from-black/40` chỉ 60%
  dưới — không tới chữ). Fixture mới `Hero.lightImage35`.
- Test trước (19 ca đỏ): `hero.test.tsx` (nút qua class `bg-vs-primary` thay style inline — đổi có chủ đích; h1 display +
  `wrap-anywhere`, không `overflow-hidden`; nút `min-h-11|12`; không class `sm:/md:/lg:/xl:` theo cửa sổ; ảnh Hero01 ở lớp
  media đúng preset; overlay 0 vẫn có gradient; Hero02 lưới `@3xl:grid-cols-2` + Media 4/3; thiếu ảnh không ô trống; bóng chữ
  chỉ ở Hero01), `feature-grid.test.tsx` (cột theo `@xl/@3xl/@5xl` thay `md:/lg:` — đổi có chủ đích; thẻ class `vs-*`;
  h2/h3; không class theo cửa sổ), `theme-vars` (Hero đọc theme qua class `bg-vs-primary`/`rounded-vs`/`font-vs-heading`).
- **Vòng chụp** (`shoot.mjs --only Hero,FeatureGrid`, 4 khung × 2 theme):
  - Vòng 1 (240 ảnh, 0 ô đỏ — ca `noSpaces` đã hết tràn nhờ `wrap-anywhere`): mở ảnh thấy **R8 hỏng** — Hero01 `lightImage`
    (ảnh sáng, overlay 0) chữ trắng gần như vô hình. Theme b vẽ dấu tiếng Việt rời ("thiê ́t kê ́") vì font serif dự phòng
    (Georgia) thiếu glyph — phát hiện 8 / A13 (font theme không được nạp), ngoài phạm vi. FeatureGrid đổi cột đúng: 4 cột
    @1440 (`many`), 3 cột @768, 1 cột ở `narrow`/375; Hero02 xếp dọc ở 375 (trước đó chia đôi, chữ bị ép cột hẹp).
  - Sửa: scrim mạnh hơn + bóng chữ `0 1px 3px rgb(0 0 0/.6)` ở Hero01. Viết `apps/lab/scripts/contrast.mjs` để đo.
  - Vòng 2 (256 ảnh, 0 ô đỏ): chữ trên ảnh sáng đọc được; không thấy lỗi mới. Dừng ở vòng 2.
- **Số đo tương phản** (chữ trắng / điểm nền sáng nhất trong vùng chữ, ảnh mẫu sáng nhất `16x9-light.svg`, chữ ẩn khi đo):

  | Ca | Eyebrow (nhỏ) | Tiêu đề (lớn) | Mô tả |
  |---|---|---|---|
  | overlay 0, trước sửa (1440 / 375) | 1.05 / 1.06 | 1.06 / 1.01 | 1.5 / 1.4 |
  | overlay 0, sau sửa (1440 / 375) | 3.65 / 3.74 | 3.75 / 3.7 | 4.96 / 4.67 |
  | overlay 35 mặc định, sau sửa (1440 / 375) | 7.23 / 7.33 | 7.35 / 7.24 | 9.0 / 8.32 |
  | ảnh mẫu tối, overlay 35 (1440) | 18.25 | 18.3 | 18.5 |

  Overlay 0 trên ảnh trắng gần như tuyệt đối: tiêu đề đạt ngưỡng chữ lớn (≥ 3:1), mô tả đạt ≥ 4.5:1; eyebrow (chữ nhỏ in hoa)
  3.65:1 — dưới 4.5, có bóng chữ hỗ trợ. Đánh đổi: ảnh tối + overlay 35 giờ tối hơn trước (scrim cố định cộng thêm).
- **Snapshot SSR** (3 snapshot có Hero/FeatureGrid, `-u`): Hero — `h1 text-3xl` → `Heading` (`font-vs-heading … text-vs-display`),
  eyebrow/subtitle → `Eyebrow`/`RichText` trong `Stack`, nút `mt-4 inline-block px-4 py-2` + style inline → `Button`
  (`bg-vs-primary … min-h-12`), lớp overlay có thêm `div` scrim; FeatureGrid — `h2 text-2xl` + `p mb-6` → `BlockHeader`,
  lưới `md:/lg:` → `Grid` (`@xl:`…), `article border p-4` + style → `Card`, ảnh `img aspect-[4/3]` → `Media`.
- Kết quả: `pnpm test` toàn monorepo xanh (builder-components 1157 + 2 skipped, renderer 49, portal 466, web 282, lab 20,
  builder-core 140, theme-engine 55, api-sdk 29, shared 10); lint + typecheck builder-components/lab xanh.
- Người **duyệt** contact sheet 2026-12-04 (A12) ⇒ sang T7.

### T7 — SiteLayout dùng `ChromeShell`, thẳng mép với khối

- `packages/builder-renderer/src/site-layout.tsx`: `<header>`/`<footer>` → `ChromeShell as=header|footer` (nền/viền vẫn inline
  qua `style`), nội dung trong `Container` mặc định (`max-w-(--vs-content-xl) px-(--vs-gutter)`) — cùng lớp nội dung với
  `BlockShell` mặc định. Bỏ `px-6` riêng; `py-4`/`py-8` + flex của header chuyển vào `div` con. `NAV_CSS` và
  `@media (max-width:767px)` giữ nguyên.
- Test trước (2 ca đỏ): `site-layout.test.tsx` — header/footer có `> [data-vs-container]` cùng `className` với lớp nội dung
  của `<BlockShell>` mặc định (so trực tiếp, không viết tay class), logo + `<details>` mobile + © nằm trong đó; không phần tử
  nào trong header/footer có `px-*` khác `px-(--vs-gutter)`. Isomorphic: `ssr-hydrate.node.test.tsx` vẫn render SiteLayout
  (kèm menu 3 cấp) ở Node không window/document — không thêm test quét mã nguồn (package không có kiểu Node).
- **Snapshot SSR** (`ssr-hydrate.node.test.tsx`, 6 snapshot, `-u`): chỉ đổi header/footer —
  `<header class="flex … px-6 py-4">` → `<header data-vs-chrome="">` + `div[data-vs-container]` + `div.flex … py-4`;
  `<footer class="px-6 py-8">` → `<footer data-vs-chrome="">` + `div[data-vs-container]` + `div.py-8`. Thân trang không đổi.
- Lab `#/site` (`apps/lab/src/app.tsx` `SiteView`): `SiteLayout` thật (menu 3 cấp, contact, © 2026) + Hero01, FeatureGrid01,
  Section01 (có RichText lồng), Faq01, CtaBand01 ca `default` qua `RenderTree`. Test `apps/lab/src/app.test.tsx` (SSR, đỏ
  trước): header/footer/khối gốc dùng chung lớp nội dung `xl` + gutter.
- Chụp `shoot.mjs --only None --frames 375,1440 --site` (4 ảnh, 0 ô đỏ): @1440 logo, menu, footer, FeatureGrid, Section,
  Faq cùng mép trái x=112 (mép phải menu ≈ mép thẻ cuối); @375 mọi mép x=16. Hero01 (chữ ở x=32 @1440) và CtaBand (dải ở
  x=32) bám gutter vì `maxWidth` mặc định `full` (Registry #124 — đúng thiết kế; shop chọn `xl` thì thẳng mép).
- Kết quả: renderer 51, lab 23, web 282, portal `site-preview` 16 — xanh; typecheck + lint renderer/lab/portal xanh.

### T8 — `pnpm new:block`, invariant khung, changelog

- `packages/builder-components/scripts/new-block.ts <Type>`: tên phải PascalCase **chỉ chữ cái** (variant `<Type>01` phải khớp
  regex `variant.key` của manifest-schema), không phải `Page`, chưa có `registry/<kebab>.manifest.ts` / `src/<kebab>/` /
  `type: '<Type>'` ở manifest nào ⇒ sinh 4 file (manifest stub `...shellProps({ maxWidthDefault: 'xl' })` + `heading`/`intro`,
  mô tả giữ chỗ "Dùng khi … Không dùng khi …"; `<Type>01.tsx` gốc `BlockShell` + `BlockHeader`, rỗng ⇒ `EditorOnlyShell` +
  `EmptyBlockHint`; fixtures `default`/`longText`/`empty`; test 4 ca). Ghi bằng cờ `wx`. Sai ⇒ thoát 1, không ghi file.
  **Không** chạy gen/lock, **không** sửa file có sẵn — in các bước tiếp (gen:registry, thêm vào `FIXTURES`, cập nhật 3 test giữ
  danh sách type viết tay, registry:lock + Gate 1, xem trong lab). Script `new:block` ở package + root.
- `scripts/lib/paths.ts`: thêm `SRC_DIR` (`VSITE_SRC_DIR`) cho test chạy trên bản sao.
- Test trước `scripts/new-block.test.ts` (2 ca đỏ; 5 ca tên sai xanh "nhờ" script chưa có — đã chạy lại xác nhận thông báo lỗi
  thật sau khi có script): bản sao tạm `registry/` + `meta/` + `src/faq` (+ `package.json` `type: module` để tsx nạp manifest
  như gen-registry); manifest nạp bằng tsx rồi qua `componentManifestSchema`; tên trùng / không PascalCase / có số / rỗng /
  `Page` ⇒ thoát ≠ 0, cây file không đổi. Tên thăm dò `NewBlockProbe` (không phải khối thật).
- **Chạy thử trọn vòng** trong git worktree tạm (scratchpad, đã xoá — không chạm `registry/`/`generated/` thật):
  `new:block PriceTable` → thêm vào `FIXTURES` → `gen:registry` (14 manifest) → typecheck + lint sạch → `shell-coverage`,
  `theme-vars`, `fixtures`, test sinh ra: 215/215 xanh. Phát hiện: 3 test giữ danh sách type viết tay (`manifests`, `op-rules`
  ×2, `public-exports`) đỏ khi thêm type — đúng thiết kế, nên script in thêm bước đó.
- Invariant 11–14 ở `packages/builder-components/CLAUDE.md`, mỗi điều ghi cơ chế máy giữ (12 chỉ một phần — cỡ chữ/khoảng
  cách cứng chưa có test chặn).
- **Invariant 13 có máy giữ cho mọi variant** (thêm ngoài plan): `shell-coverage.node.test.tsx` quét class `sm:/md:/lg:/xl:`
  ở mọi variant × fixture × site/editor; nợ đã biết `VIEWPORT_DEBT` = ImageText01/02, ServiceHighlight01, Steps02,
  Testimonials01/02 (chưa dựng lại bằng primitives) — danh sách chỉ co (khối hết nợ mà còn tên ⇒ đỏ). Fixture mới
  `ImageText.withImage` (ảnh + `imagePosition: right`) để lộ lưới 2 cột của ImageText.

## §11 — Đóng task (2026-12-04)

- **Toàn monorepo** (sau T8, `db7f207`): `pnpm typecheck` 12/12, `pnpm lint` 12/12, `pnpm test` 11/11 — builder-components 1185
  + 2 skipped, renderer 51, portal 466, web 282, lab 23, builder-core 140, theme-engine 55, api-sdk 29, shared 10.
  `dotnet test backend/tests/ComponentSchemaTests --artifacts-path .superpowers/be-artifacts` 177/177.
- **`Docs/DOCKER-TEST-DEBT.md`:** đã đọc — mục Pending rỗng; task không thêm test Testcontainers nào ⇒ không ghi gì.
- **Smoke app thật — CHƯA CHẠY ĐƯỢC.** `Vsite.Api` build từ nhánh lên `:5270`, `apps/web` dev lên `:3000`
  (`API_ORIGIN`/`ROOT_DOMAIN` như WEBSITE-007), nhưng máy không có Redis (`:6379`) và Docker daemon không chạy ⇒ mọi request
  site 500 (`RedisConnectionException` ở tenant resolution) ⇒ web 502. Portal editor còn cần đăng nhập người. Đã tắt các server
  đã bật, không đụng tiến trình khác. Thay thế một phần: lab `narrow` (khối trong cột 360px giữa trang 1440 — container query
  đổi theo khối), `ssr-hydrate.test.tsx` (hydrate không lệch). **Còn phải làm cùng người** (máy có Docker): `docker compose up`
  Redis → API + web → mở `smokef21793979477503.vsite.local:3000` bắt console (không cảnh báo hydration); Portal editor kéo
  cửa sổ hẹp/rộng ⇒ lưới FeatureGrid đổi cột theo canvas, khối không co về 0 (`container-type: inline-size`, review W4).
- **Review toàn nhánh** (`change-reviewer`) ⇒ `review.md`: 0 lỗi bảo mật/ranh giới; C1 + W1–W5 + S1–S10. Xử lý bên dưới.

### Sau review

- **W1 + S2** — `shell-coverage.node.test.tsx`: test "bỏ lề riêng" giờ kiểm **phần tử đầu tiên trong `[data-vs-container]`**
  (cả site lẫn editor) không có `px-*`/`py-1x`/`max-w-4xl|6xl` (trước chỉ kiểm thẻ gốc — luôn là BlockShell, rỗng nghĩa).
  Ngoại lệ có lý do `OWN_FRAME_OK` = CtaBand01/02 (dải màu cần lề trong, ruling T4) — ca ngoại lệ khẳng định regex có bắt
  `px-6`, nên test không rỗng nghĩa. Ca "3 prop hiệu lực" kiểm `max-w` trên thẻ container, không trên toàn HTML.
- **S1** — `tests/public-exports.test.ts`: `src/index.ts` không export `FIXTURES`/`fixturesFor`/`FIXTURE_BINDING_DATA` (A14).
- **S4** — `Media` thêm `priority` (`loading=eager` + `fetchPriority=high`); Hero01/02 dùng (test trước: 3 ca đỏ). Trước T6
  Hero01 là `background-image` tải ngay; T6 vô tình làm lười ⇒ chậm LCP. React 19 sinh thêm `<link rel="preload" as="image"
  fetchPriority="high">` (SSR cả tài liệu thì nằm ở `<head>`). **Snapshot SSR** (`ssr-hydrate.node`, 2 snapshot có Hero, `-u`):
  2 ảnh Hero `loading="lazy"` → `loading="eager" fetchPriority="high"` + 2 thẻ preload — không đổi gì khác.
  `shell-coverage` `rootTag` bỏ qua preload đứng đầu.
- **S3** — `shoot.mjs --only` kiểm tên với type đọc từ manifest (tên lạ ⇒ lỗi, không chụp); `--only SiteLayout` = chỉ `#/site`
  (thay mẹo `--only None --site` dùng ở T7).
- **S9** — `new-block.ts` ghi tất cả hoặc không: lỗi giữa chừng ⇒ gỡ file đã ghi + thư mục mới.
- **S7** — `packages/builder-renderer/CLAUDE.md`: luật header/footer qua `ChromeShell`, không `px-*` riêng.
- **S5** — Hero02 bỏ `min-h-[400px]` cũ (chiều cao theo nội dung + ảnh 4/3); ghi thêm ở đây, cạnh ý "thiếu ảnh không còn ô
  `surface`" của T6.
- **S6** — `--vs-gutter: clamp(1rem, 4vw, 2rem)` theo viewport là **có chủ đích**: header/footer (ngoài khối) dùng cùng gutter
  nên mép luôn thẳng; trong canvas hẹp gutter vẫn theo cửa sổ — chấp nhận, ghi ở đây.
- **S10** — `BlockHeader` sanitize `intro` hai lần: không sửa (đúng, chỉ tốn công; sanitize là thuần, kết quả như nhau).
- **C1** — `DesignIdeal/07` §8.2 viết đè: props Section = `...shellProps({ maxWidthDefault: 'xl' })` + bảng 3 prop khung; banner
  thêm WEBSITE-010, Changelog trỏ file này, Stale ghi §8.1/§8.3–8.5 chưa vẽ 3 prop khung; `pnpm gen:doc-index`.
- **W5** — DECISIONS #124–#127: "✅ Đã code (WEBSITE-010, chờ Gate 2)" + test giữ.
- **W3** — `00-INDEX.md` §4: "Cần bạn chốt" (overlay Hero, màu chữ theo nền, sanitize-html→postcss) + "Nợ" (smoke, `VIEWPORT_DEBT`,
  10 khối, font theme).
- **W4** — mục §11 này.
- **W2 — chờ người:** `overlayOpacity` của Hero đổi nghĩa (scrim cố định cộng thêm) — không tự quyết; ghi ở "Chưa làm xong".
- Sau sửa: builder-components 1189 + 2 skipped, renderer 51, lab 23, web 282, portal 466; typecheck + lint các package chạm xanh.

## Sau báo cáo Gate 2 — lab mẫu component cho người review (2026-12-04)

Người yêu cầu: "trong apps/lab không thấy các component sample — mỗi component cần đủ biến thể để human review đánh giá
(đủ thành phần chưa, đủ đẹp chưa) rồi chỉnh". Làm trong WEBSITE-010, **không đổi Registry**.

- **Lab: mục lục + trang theo component.** `#/` (mặc định) = lưới thẻ mọi component (nhãn manifest, số variant, số bộ dữ
  liệu, mô tả). `#/t/{Type}/{fixture}` = mọi variant của component xếp dọc, mỗi variant có key — nhãn, mô tả manifest, chip
  "Thành phần" (nhãn prop variant dùng, mờ khi bộ dữ liệu đang chọn để trống) và khối render thật. Toolbar: "Mục lục",
  chọn "Component", "Bộ dữ liệu" dùng cho cả trang component. Test: `app.test.tsx`, `route.test.ts`.
- **Fixtures `default` đầy đủ, nội dung spa thật.** Trước: 10/13 type chỉ có `default` sơ sài, nên hai variant trông như nhau
  (vd. CtaBand02 không có ảnh). Test mới `fixtures.test.ts` "ca default lấp đủ thành phần của mọi variant": mọi `usesProps`
  (trừ 3 prop khung) có giá trị, mọi `itemProps` của list có ở ít nhất một item, dữ liệu binding có ≥4 dịch vụ Active,
  ≥3 có ảnh và ≥2 nhóm. Đỏ trước (17 variant), xanh sau. Thêm bộ dữ liệu biên cho CtaBand, Faq, Gallery, ImageText,
  RichText, Section, ServiceGrid, Stats, Steps, Testimonials. `FIXTURE_BINDING_DATA`: 3 nhóm, 6 dịch vụ Active + 1 Draft.
- **Lab hiện dịch vụ Draft chỉ khi `editing`** (`labBindingData`, cùng luật endpoint public/editor #121). Test
  `lab-context.test.ts` viết **cùng lúc** với sửa, không thấy đỏ trước — ghi thật.
- **Lỗi có sẵn, sửa gốc: HTML `basic` mất kiểu.** Preflight Tailwind xoá kiểu `h2–h4/ul/ol/blockquote/a`, nên RichText01,
  câu trả lời Faq01, thân ImageText và mô tả ServiceHighlight01 hiện danh sách không dấu và tiêu đề phụ như đoạn thường
  (thấy ở lab `#/t/RichText`). Giờ `PROSE` (`primitives/typography.tsx`) = `data-vs-prose` + class `[&_…]` chỉ dùng token
  `vs-*`. Primitive `RichText` profile `basic` tự dùng, bốn chỗ chèn tay cũng dùng. Test `src/rich-prose.test.tsx` quét mọi
  variant × mọi fixture: thẻ `h2–h4/ul/ol/blockquote` không có `class` (tức là từ HTML người nhập) phải nằm trong
  `[data-vs-prose]`. Đỏ trước (9 ca + primitive). Snapshot SSR renderer cập nhật: đã so, bỏ markup prose thì trùng khít bản cũ.
- Kiểm: builder-components 1308 + 2 skipped, renderer 51, lab 28, web 282, portal 466; typecheck, lint, `check:docs` xanh.
  Đã mở ảnh lab `#/`, `#/t/{CtaBand,Testimonials,ServiceGrid,Steps,ImageText,RichText,Faq,Gallery,Stats,Hero}`.

**Giả định tự đặt:** route `#/t/…` (route `#/c/…` cũ giữ nguyên cho `shoot.mjs`); chip thành phần lấy nhãn prop từ manifest,
không viết tay; nội dung mẫu là spa (đúng khách mục tiêu); khoảng cách prose dùng `--vs-stack-*`, `li+li` dùng `mt-1`
(chưa có token nhỏ hơn).

## Chưa làm xong / theo dõi

1. **Smoke app thật** (§11) — xem trên; cần máy có Redis/Docker + người đăng nhập portal.
2. **W2 — người chốt:** Hero `overlayOpacity` giờ là "độ tối thêm" trên scrim cố định (0 vẫn tối 45–70% để chữ đọc được trên ảnh
   sáng — R8; mặc định 35 tối hơn trước). Lựa chọn: (a) chấp nhận như hiện tại; (b) scrim giảm khi `overlayOpacity` tăng
   (tổng độ tối gần như cũ ở 35, vẫn giữ sàn cho R8); (c) đổi Registry (prop mới) — không làm trong task này. Eyebrow ở
   overlay 0 chỉ 3.65:1 (chữ nhỏ < 4.5) — cũng cần chấp nhận hoặc nâng sàn scrim.
3. **`BlockShell` không đổi màu chữ theo `background`** (có từ trước, thấy ở lab `#/site`): Section nền `primary` + chữ `text` ≈
   2.7:1. Cần quyết định ánh xạ nền → tone chữ (vd. `primary`/`secondary` ⇒ chữ `background`) — chạm #124.
4. **`sanitize-html` kéo `postcss`** (`path`/`fs`/`url`/`source-map-js`) vào bundle trình duyệt portal/web/lab — có sẵn, chạm #67
   (sanitize hai lớp), nhạy bảo mật ⇒ cần người quyết hướng (vd. sanitizer phía client khác, chỉ sanitize HTML không CSS).
5. **`VIEWPORT_DEBT`** 6 variant + 10 khối chưa dựng lại bằng primitives (cỡ chữ/khoảng cách cứng — invariant 12 một phần).
6. **Font theme chưa nạp** (plan §2 phát hiện 8 / A13): theme serif vẽ dấu tiếng Việt rời ở font dự phòng.
7. **Hero mặc định `maxWidth: full`** (Registry #124): chữ Hero bám gutter, không thẳng mép logo ở màn rộng (lab `#/site` @1440:
   x=32 vs x=112) — đúng thiết kế đã chốt; shop chọn `xl` thì thẳng mép. Nếu muốn mặc định thẳng mép thì đổi Registry (Gate 1).
8. **Góp ý của người review lab** (thêm sub-title, ảnh, hiệu ứng…): thêm prop/variant = đổi Registry ⇒ Gate 1 trước khi code.
   Ghi nhận khi xem: ImageText01/02 ở 1440 trông gần giống nhau; ảnh mẫu là SVG trừu tượng giống nhau; Faq mặc định đóng hết.
