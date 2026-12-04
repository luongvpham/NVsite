# WEBSITE-010 — Bộ khung component thống nhất + `apps/lab`

> **Đã chốt 2026-12-03 · đã code T1–T8, chờ Gate 2 (2026-12-04)** (người duyệt plan + giả định A1–A14 theo đề xuất)
>
> **Lane C.** Chạm Component Registry (13 manifest + `registry.lock.json`), thêm app mới `apps/lab`, đổi gốc DOM của mọi
> component builder và `SiteLayout`. Không chạm OpenAPI.
> Cổng: Gate 1 (diff Registry, cuối T3) → Gate 2. Tuần tự S0 (T1–T3) → S1 (T4–T8).
>
> **Người thực thi dùng skill:** `superpowers:executing-plans` (hoặc `superpowers:subagent-driven-development`). Mỗi bước
> có checkbox `- [ ]`. Đọc [`brief.md`](brief.md) trước.

**Mục tiêu:** mọi khối builder có chung một bộ khung (nền, khoảng cách trên dưới, bề rộng, kiểu chữ, nút, thẻ) nên trông
thống nhất, lồng nhau không chồng padding, đúng ở mọi bề rộng; chủ shop chỉnh được nền/khoảng cách/bề rộng của **từng
khối** chứ không chỉ của `Section`. Dev (và AI agent) có `apps/lab` để dựng, xem, chụp UI của từng khối trước khi đưa vào
editor.

**Plan nguồn đã duyệt:** `C:\Users\phamv\.claude\plans\ng-r-i-nh-ethereal-flame.md`.
**Nhu cầu dữ liệu:** [`data-needs.md`](data-needs.md) · **Quyết định liên quan:** #17, #19, #23, #43, #62, #63, #122, #123.

## 1. Yêu cầu (đã chốt với người)

- **Người dùng:** chủ shop (chỉnh khung khối trong editor Portal) · khách xem Shop Site (`apps/web`) · dev/AI agent (lab).
- **Điểm chạm:** `packages/theme-engine` (cầu nối Tailwind), `packages/builder-components` (primitives, 13 manifest, 13
  component), `packages/builder-renderer` (`SiteLayout`), `apps/web` + `apps/portal` (`app.css`), `apps/lab` (mới).
- **Đã chốt, không bàn lại:**
  - `BlockShell` bọc gốc mọi block; 3 prop khung `background`, `paddingY`, `maxWidth` thêm vào manifest kiểu additive,
    **trùng tên và tập giá trị với `Section`**.
  - Header/footer: chỉ chuẩn bị khung (`ChromeShell` + refactor `SiteLayout`), **chưa** thành component Registry.
  - Lab = `apps/lab` (Vite nhỏ, render qua `RenderTree` thật + fixtures). Không Storybook.
  - Không Next.js. shadcn chỉ lấy cách làm (cva, copy source vào `primitives/`). Radix chỉ cho primitive tương tác.
    Motion chỉ qua `LazyMotion`.
  - Responsive bắt buộc, mobile-first, layout khối dùng container query.
- **Xong nghĩa là:** (1) 13 khối render qua `BlockShell`, 3 prop khung có hiệu lực ở mọi khối; (2) Hero + FeatureGrid
  dựng lại bằng primitives, người duyệt contact sheet; (3) `SiteLayout` thẳng mép với block; (4) `pnpm --filter
  @vsite/lab dev` chạy, `shoot.mjs` ra contact sheet; (5) `pnpm new:block` sinh khối mới đúng khung; (6) `changelog.md`.
- **Không làm trong task này:**
  - Dựng lại 10 component còn lại bằng primitives (mỗi component một task nhỏ sau).
  - Header/Footer thành component Registry; Radix Accordion/Carousel; baseline `toHaveScreenshot` tự động.
  - `srcset` theo preset ảnh; token khung thành token shop chỉnh được.
  - Khối C2 (video, bản đồ, slide…) — vẫn là bước kế sau task này.

## 2. Hiện trạng (khảo sát 2026-12-03, `master` @ `991d73c`)

| Khả năng | Trạng thái | Ở đâu | Ghi chú bằng lời thường |
|---|---|---|---|
| Prop nền/padding/bề rộng | 🟡 chỉ Section | [section.manifest.ts:37-73](../../../packages/builder-components/registry/section.manifest.ts#L37-L73) | `background` (color, default `'background'`), `paddingY` `sm\|lg`, `maxWidth` `lg\|xl` (1024/1280), group "Hiển thị" |
| Style nền/padding của Section | ✅ | [section-style.ts:9-12](../../../packages/builder-components/src/section/section-style.ts#L9-L12) | `sm` = 40% của `--vs-section-gap` |
| Giới hạn bề rộng | 🟡 chỉ Section01 | [Section01.tsx:5-11](../../../packages/builder-components/src/section/Section01.tsx#L5-L11) | `max-w-4xl`/`max-w-6xl` + `px-6`; Section02 chỉ `px-6` ([Section02.tsx:8](../../../packages/builder-components/src/section/Section02.tsx#L8)) |
| 12 khối còn lại có khung | ❌ | vd. [Hero01.tsx:13-17](../../../packages/builder-components/src/hero/Hero01.tsx#L13-L17), [feature-grid-block.tsx:43](../../../packages/builder-components/src/feature-grid/feature-grid-block.tsx#L43) | Gốc là `<section>`/`<div>` trần; đặt thẳng dưới root ⇒ không padding, không giới hạn rộng |
| Tên prop khung trùng prop cũ | ✅ không trùng | 12 manifest còn lại | Không khối nào có sẵn `background`/`paddingY`/`maxWidth` ⇒ thêm được mà không đụng |
| Heading khối | 🟡 lặp, lệch | [Faq01.tsx:31](../../../packages/builder-components/src/faq/Faq01.tsx#L31) `mb-2` · [gallery-parts.tsx:16](../../../packages/builder-components/src/gallery/gallery-parts.tsx#L16) `mb-4` · [Stats01.tsx:27](../../../packages/builder-components/src/stats/Stats01.tsx#L27) `mb-6` · [cta-band-block.tsx:42](../../../packages/builder-components/src/cta-band/cta-band-block.tsx#L42) không margin | 11 bản `<h2 text-2xl font-semibold>` viết lại ở từng khối |
| Nút | 🟡 lặp, lệch | [hero-parts.tsx:35](../../../packages/builder-components/src/hero/hero-parts.tsx#L35) `px-4` · [cta-band-block.tsx:56](../../../packages/builder-components/src/cta-band/cta-band-block.tsx#L56) `px-5` · [image-text-block.tsx:52](../../../packages/builder-components/src/image-text/image-text-block.tsx#L52) · [ServiceHighlight01.tsx:71](../../../packages/builder-components/src/service-highlight/ServiceHighlight01.tsx#L71) | Cao `py-2` ≈ 40px, dưới mức chạm 44px |
| Thẻ (card) | 🟡 lặp, lệch | [feature-grid-block.tsx:74](../../../packages/builder-components/src/feature-grid/feature-grid-block.tsx#L74) `p-4` · [service-card.tsx:60](../../../packages/builder-components/src/service-grid/service-card.tsx#L60) `p-4` · [ServiceHighlight01.tsx:37](../../../packages/builder-components/src/service-highlight/ServiceHighlight01.tsx#L37) `p-6` | |
| Lưới cột | 🟡 lặp 3 nơi, 2 nơi không responsive | [feature-grid-block.tsx:14-17](../../../packages/builder-components/src/feature-grid/feature-grid-block.tsx#L14-L17) · [Gallery01.tsx:6](../../../packages/builder-components/src/gallery/Gallery01.tsx#L6) · [ServiceGrid01.tsx:8](../../../packages/builder-components/src/service-grid/ServiceGrid01.tsx#L8) | Gallery/ServiceGrid `grid-cols-3` cứng ⇒ điện thoại 375px vẫn 3 cột |
| Theme → CSS | ✅ inline style | [css-vars.ts:95-152](../../../packages/theme-engine/src/css-vars.ts#L95-L152) | `colorVar`/`radiusVar`/`themeStyle`; mọi màu đi qua `style`, không qua class |
| Tailwind ↔ biến theme | ❌ | [apps/web app.css:1-8](../../../apps/web/src/styles/app.css#L1-L8), [apps/portal app.css:1-9](../../../apps/portal/src/styles/app.css#L1-L9) | Chỉ có preset chrome ([tailwind-preset.js](../../../packages/ui/tailwind-preset.js)) định nghĩa `primary`… |
| `--vs-font-scale` ăn vào chữ | 🟡 chỉ chữ thường | [css-vars.ts:150](../../../packages/theme-engine/src/css-vars.ts#L150) | Đặt `font-size` ở khung gốc; chữ có class `text-2xl` tính theo `rem` của `<html>` nên **không** co theo scale |
| Container query | ❌ | — | Tailwind 4.3 có sẵn `@container`/`@md:` (không cần plugin). Chưa chỗ nào dùng |
| Canvas editor | ✅ div trong cột giữa | [editor-shell.tsx:178-183](../../../apps/portal/src/components/website/editor-shell.tsx#L178-L183) | Lưới `14rem_1fr_20rem` ⇒ cửa sổ 1440 thì canvas ≈ 896px, nhưng `lg:` vẫn bật theo cửa sổ |
| Editor bọc node | ✅ | [editor-canvas.tsx:158-167](../../../apps/portal/src/components/website/editor-canvas.tsx#L158-L167) | Bọc mỗi node bằng `div`; chèn `DropSlotZone` vào `children` của khối chứa bằng `cloneElement` ⇒ Section phải render `children` nguyên vẹn |
| Header/Footer | ✅ viết tay | [site-layout.tsx:29-75](../../../packages/builder-renderer/src/site-layout.tsx#L29-L75) | `px-6`, không giới hạn bề rộng ⇒ mép logo/footer không thẳng với nội dung khối |
| Menu mobile | ✅ media query | [site-layout.tsx:81-113](../../../packages/builder-renderer/src/site-layout.tsx#L81-L113) | `@media (max-width:767px)` — viewport thật, giữ nguyên |
| Node mới có props mặc định | ❌ cố ý | [new-node.ts:18-24](../../../packages/builder-core/src/tree/new-node.ts#L18-L24) | Node chỉ có `id/type/variant`; component tự xử lý prop thiếu ⇒ "prop trống" là trạng thái phổ biến nhất |
| Inspector chọn màu | 🟡 không có "trống" | [Inspector.tsx:257-275](../../../packages/builder-components/src/inspector/Inspector.tsx#L257-L275) | `color-token` không có option rỗng ⇒ không biểu diễn/không quay lại được "theo nền trang" |
| Inspector nhóm field | ✅ | [Inspector.tsx:63-78](../../../packages/builder-components/src/inspector/Inspector.tsx#L63-L78) | Mỗi `group` một `fieldset`, theo thứ tự xuất hiện |
| Guard màu chrome | ✅ | [theme-vars.node.test.tsx:75-92](../../../packages/builder-components/src/theme-vars.node.test.tsx#L75-L92) | Cấm `bg-primary`…; **đòi** chuỗi `var(--vs-` trong HTML ⇒ khối chuyển sang class `bg-vs-*` sẽ đỏ, phải đổi guard |
| Bảng ca test tay | ✅ | [theme-vars.node.test.tsx:40-63](../../../packages/builder-components/src/theme-vars.node.test.tsx#L40-L63) | `CASES` 21 variant, ép đủ variant |
| Quy tắc additive | ✅ enforce | [lock-snapshot.ts:116-202](../../../packages/builder-components/scripts/lib/lock-snapshot.ts#L116-L202) | Thêm prop, thêm option là hợp lệ; xoá option/đổi kind/thêm `requiresProps` là FAIL. `group`/`order`/`label` không nằm trong lock |
| BE đọc Registry | ✅ link thẳng | [Vsite.Api.csproj:61-64](../../../backend/src/Vsite.Api/Vsite.Api.csproj#L61-L64) | BE đọc `generated/props-schemas.json`, `tree-rules.json` — không có bản sao cần đồng bộ |
| cva/clsx/tailwind-merge | ✅ ở `packages/ui` | [packages/ui/package.json:13-16](../../../packages/ui/package.json#L13-L16) | Chưa có trong `builder-components` |
| Playwright, `shoot.mjs`, lab | ❌ | — | Chưa có ở đâu trong repo |
| SSR snapshot renderer | ✅ | [ssr-hydrate.node.test.tsx](../../../packages/builder-renderer/tests/ssr-hydrate.node.test.tsx), fixture [home.tree.json](../../../packages/builder-renderer/tests/fixtures/home.tree.json) | Section01 > Hero01… ⇒ snapshot sẽ đổi có chủ đích ở bước 4 |

### Phát hiện khi khảo sát

1. **Section `background` có default `'background'`** ([section.manifest.ts:42](../../../packages/builder-components/registry/section.manifest.ts#L42)),
   và [section-style.ts:11](../../../packages/builder-components/src/section/section-style.ts#L11) luôn tô nền (thiếu prop
   ⇒ `background`). Plan nguồn muốn khối khác "trống = không tô nền, kế thừa". Hai ngữ nghĩa này khác nhau ⇒ hỏi người.
2. **Section không có `none`/`full`.** `paddingY` chỉ `sm|lg`, `maxWidth` chỉ `lg|xl`. Hero/CtaBand cần `full`. Thêm
   option là additive.
3. **Khối tự có padding gốc:** CtaBand `px-6 py-12` ([cta-band-block.tsx:33](../../../packages/builder-components/src/cta-band/cta-band-block.tsx#L33)),
   Hero02 `px-6` ([Hero02.tsx:12](../../../packages/builder-components/src/hero/Hero02.tsx#L12)), Hero01 nội dung `px-6`
   ([Hero01.tsx:17](../../../packages/builder-components/src/hero/Hero01.tsx#L17)). Bọc `BlockShell` mà không bỏ thì chồng padding.
4. **Khối trả `null` trên site khi rỗng** (FeatureGrid, Steps, Testimonials, Stats, Faq, Gallery — vd.
   [feature-grid-block.tsx:36](../../../packages/builder-components/src/feature-grid/feature-grid-block.tsx#L36)). `BlockShell`
   phải bọc **sau** nhánh `return null`, không thì site có khối trống cao bằng padding.
5. **`tailwind-merge` 2.x không biết utility tuỳ biến** (`text-vs-h2` là cỡ chữ hay màu?) ⇒ gộp class dễ xoá nhầm. Hoặc
   không dùng `twMerge` cho class `vs-*`, hoặc `extendTailwindMerge` khai rõ nhóm.
6. **Mốc container query khác mốc viewport:** `@md` = 28rem (448px), `md:` = 768px. Plan nguồn ghi `@md:`/`@lg:` cho
   lưới; dùng nguyên sẽ ra 2–3 cột ở bề rộng quá hẹp. Phải chọn lại mốc (đề xuất `@xl`/`@3xl`/`@5xl`).
7. **Nút cao ≈ 40px** (`py-2` + chữ 16px) — dưới mức chạm 44px mà plan nguồn đặt.
8. **Font của theme không được nạp ở đâu cả.** Theme chọn được `Be Vietnam Pro`, `Inter`, `Playfair Display`, `Lora`
   ([css-vars.ts:75-77](../../../packages/theme-engine/src/css-vars.ts#L75-L77)), nhưng `apps/web` chỉ nạp `app.css`
   ([__root.tsx:15](../../../apps/web/src/routes/__root.tsx#L15)), không có `@font-face` hay link font nào. Máy khách không
   cài sẵn font ⇒ rơi về `system-ui`/`Georgia`. **Ngoài phạm vi task này** (đề xuất task riêng: tự host font có subset
   tiếng Việt). Lab cũng chịu cùng giới hạn; ảnh chụp sẽ ra font dự phòng.
9. **Plan nguồn ghi "cva đã dùng trong `packages/ui`"** — đúng ([packages/ui/package.json:13](../../../packages/ui/package.json#L13)),
   nhưng `builder-components` chưa có dep này ⇒ thêm `class-variance-authority` + `clsx` (cùng version với `packages/ui`).

## 3. Flow

### Flow 1: Chủ shop chỉnh khung một khối trong editor

```text
1. Thả Hero vào trang (node chỉ có id/type/variant)       ✅ new-node.ts:18-24
2. Canvas vẽ Hero: tràn viền, padding lg, nền trong suốt  ❌ Hero01 chưa có khung → T4 (bọc BlockShell)
3. Mở Inspector → nhóm "Khung": Màu nền / Khoảng cách /   ❌ manifest chưa có 3 prop → T3 (Gate 1)
   Bề rộng
4. Chọn Màu nền = surface → canvas đổi nền ngay           ❌ T3 + T4
5. Chọn lại "Theo nền trang" → prop bị xoá, nền trong suốt ❌ Inspector color-token chưa có option trống → T4
6. Lưu nháp → BE validate props                           ✅ BE đọc generated/props-schemas.json (Vsite.Api.csproj:64)
                                                             — chỉ cần gen:registry; thêm ca test tương đương (T3)
7. Publish → site vẽ đúng khung                            ❌ T4
```

Nhánh lỗi / ngoại lệ (đã chốt):
- Giá trị lạ hoặc cũ (`background: 'muted'`, `paddingY: 'huge'`) ⇒ coi như trống, không lỗi, không lọt CSS lạ (R3).
- Khối rỗng trên site (FeatureGrid 0 item…) ⇒ **không** có vỏ khung, HTML rỗng như hiện tại (R1).
- Khối trong Section ⇒ không chồng padding/gutter (R2).

### Flow 2: Khách xem Shop Site trên điện thoại

```text
1. SSR apps/web → SiteLayout + RenderTree                 ✅ site-view.tsx:33-45
2. Header/footer thẳng mép với nội dung khối              ❌ T7 (ChromeShell + Container)
3. Lưới thẻ 1 cột ở 375px, 2 cột ở tablet, 3–4 ở desktop  🟡 FeatureGrid có (theo viewport), Gallery/ServiceGrid không
                                                             → T6 cho FeatureGrid (container query); 2 khối kia ở task sau
4. Không tràn ngang, dấu tiếng Việt không bị cắt          ❌ chưa có cách kiểm → T5 (shoot.mjs đo scrollWidth) + T6
5. Không cảnh báo hydration                               ✅ ssr-hydrate.node.test.tsx — giữ xanh ở T4, T7
```

### Flow 3: Dev / AI agent dựng một khối mới

```text
1. pnpm new:block Pricing → manifest stub + thư mục +      ❌ T8
   Pricing01.tsx bọc BlockShell + fixtures + test
2. Ghép UI từ primitives                                  ❌ T2
3. pnpm --filter @vsite/lab dev → chọn khối/fixture/theme/ ❌ T5
   khung 375/768/1440/cột hẹp
4. node apps/lab/scripts/shoot.mjs --only Pricing →        ❌ T5
   ảnh + contact sheet + báo tràn ngang/console error
5. gen:registry + registry:lock → Gate Registry            ✅ quy trình có sẵn
```

## 4. Đã chốt trong session lập plan

| # | Chốt | Ai chốt |
|---|---|---|
| #124 | **Khung khối chung (`BlockShell`).** Mọi variant có gốc là `BlockShell`; 3 prop khung `background` · `paddingY` · `maxWidth` cùng tên, cùng tập giá trị ở mọi khối (kể cả Section): `background` = key màu theme, trống = trong suốt; `paddingY` = `none\|sm\|md\|lg` (0/40/70/100% `--vs-section-gap`), trống = `lg` ở gốc trang, `none` khi lồng; `maxWidth` = `md\|lg\|xl\|full` (768/1024/1280/tràn), trống = mặc định của khối (Hero/CtaBand `full`, còn lại `xl`). Khối lồng không chồng padding/gutter (`ShellContext`). Giá trị lạ = trống. Inspector nhóm "Khung" | người (plan nguồn + Q1–Q3, 2026-12-03) |
| #125 | **Cầu nối theme ↔ Tailwind + responsive theo khối.** `packages/theme-engine/src/tailwind.css` ánh xạ biến theme sang utility namespace `vs-*` qua `@theme inline` (màu, font, radius, shadow, thang chữ `--text-vs-*` nhân `--vs-font-scale`). Token khung (gutter, bề rộng nội dung, khoảng cách stack) là hằng CSS, **không** vào `config/theme-tokens.json`. Giá trị động theo prop (màu nền của khối) vẫn qua `colorVar()` inline; style tĩnh qua class `vs-*`. Layout trong khối dùng container query (`@container` ở `BlockShell`); media query chỉ cho thứ thuộc viewport (menu site). Mobile-first; nút/link ≥ 44px | người (plan nguồn, 2026-12-03) |
| #126 | **Lab dựng/xem UI = `apps/lab`**, không Storybook: Vite nhỏ, hash route, không API, render qua `RenderTree` thật + fixtures `src/<comp>/<comp>.fixtures.ts` + `RenderContext` mock. `scripts/shoot.mjs` (Playwright) chụp variant × fixture × khung × theme, đo tràn ngang + console error, sinh contact sheet. Chưa có baseline screenshot tự động | người (plan nguồn, 2026-12-03) |
| #127 | **Thư viện UI cho component site:** không Next.js; shadcn chỉ lấy cách làm (cva + copy source vào `primitives/`, màu `vs-*`); Radix chỉ cho primitive tương tác khi HTML gốc không đủ; Motion chỉ qua một primitive dùng `LazyMotion` + `domAnimation`, tôn trọng `prefers-reduced-motion`; bộ block dựng sẵn chỉ để tham khảo bố cục, phải kiểm license | người (plan nguồn, 2026-12-03) |
| — | Header/Footer chỉ chuẩn bị khung (`ChromeShell` + refactor `SiteLayout`), chưa vào Registry | người |
| — | Thí điểm làm đẹp chỉ Hero + FeatureGrid; 10 khối còn lại mỗi khối một task sau | người |

## 5. Trình tự session

Không có session BE (không chạm OpenAPI, BE chỉ đọc file generated). Hai session FE tuần tự, cổng ở giữa:

| Session | Bước | Kết thúc bằng |
|---|---|---|
| **S0 — Nền + Registry** | T1 cầu nối theme · T2 primitives · T3 prop khung trong 13 manifest | **Gate 1: DỪNG**, gửi người `registry-diff.md` (diff `registry.lock.json` + `property-panel`), chờ duyệt |
| **S1 — Áp khung + lab** | T4 bọc 13 khối · T5 lab + `shoot.mjs` · T6 làm đẹp Hero + FeatureGrid (**gửi contact sheet**) · T7 `SiteLayout` · T8 `new:block` + CLAUDE.md + `changelog.md` | §11 review toàn nhánh → Gate 2 |

Vì sao T1–T2 trước Registry: primitives không phụ thuộc manifest (nhận props thường), làm trước để Gate 1 duyệt Registry khi
đã thấy được `BlockShell` thực sự dùng 3 prop thế nào. Nếu Gate 1 đổi tập giá trị, chỉ sửa bảng ánh xạ trong `BlockShell`.

Mỗi bước xong là một commit (có thể nhiều commit trong một bước). Task chỉ xong khi có `changelog.md`.

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| Isomorphic (#23): primitives không `window`/`document` | lint `no-restricted-globals` ([eslint.config.mjs:118-127](../../../eslint.config.mjs#L118-L127)) + test SSR `@vitest-environment node` | T2, T4 |
| `packages/` không import `apps/`; renderer không import `builder-core` | lint ([eslint.config.mjs:129-171](../../../eslint.config.mjs#L129-L171)) | mọi T |
| Lab không gọi API, không import `builder-core`/`api-sdk` | lint block mới cho `apps/lab/**` | T5 |
| Additive (#43, #62): chỉ thêm prop/option | `check-additive` trong `gen:registry` + pre-commit + `registry.lock.json` | T3 |
| Không sửa tay `generated/**` | hook `guard-write.mjs` + `gen:registry` | T3 |
| Không enum TS (#19) — tập giá trị khung là `const` object + union | lint `TSEnumDeclaration` ([eslint.config.mjs:108-114](../../../eslint.config.mjs#L108-L114)) | T2, T3 |
| Không màu chrome trong khối | guard [theme-vars.node.test.tsx:75-88](../../../packages/builder-components/src/theme-vars.node.test.tsx#L75-L88) (mở rộng nhận `vs-*`) | T4 |
| Link/ảnh chỉ qua `useRenderContext()` (invariant 8 package) | test `Button`/`Media` dùng ctx mock | T2 |
| Lexical không lọt vào bundle site | [lexical-isolation.test.ts](../../../packages/builder-components/tests/lexical-isolation.test.ts) — primitives không import `inspector/`, `rich-text-editor/` | T2 |
| Một nguồn danh sách màu: không viết tay `colorKeys` lần hai | test `tailwind.css` đọc `config/theme-tokens.json` so khớp | T1 |
| Mọi variant gốc là `BlockShell` | test `shell-coverage.node.test.tsx` (mọi key `registryMap`) | T4 |
| Mọi variant có fixture | test đọc `src/fixtures.ts` (thay ép `CASES`) | T5 |
| Không Radix/Motion trong task này | review (`package.json` của `builder-components`) — không có primitive tương tác nào trong phạm vi | — |

## 7. Review focus — lỗi dễ lọt khi spec im lặng

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | Khối rỗng trên site (FeatureGrid 0 item, Gallery 0 ảnh…) | HTML rỗng `''`, không vỏ `BlockShell` có padding | T4 — ca C1 cũ ([theme-vars.node.test.tsx:100-102](../../../packages/builder-components/src/theme-vars.node.test.tsx#L100-L102)) giữ xanh + ca Gallery/Hero |
| R2 | Khối trong Section01 (`RichText`, `Hero`) | Không cộng padding dọc, không cộng gutter; có `background` ⇒ thêm gutter + padding trong nhỏ | T2 (đơn vị), T4 (qua `RenderTree`) |
| R3 | Giá trị lạ/cũ: `background: 'muted'`, `'#ff0000'`, `paddingY: 'huge'`, `maxWidth: 'xxl'` | Như trống; chuỗi lạ không xuất hiện trong HTML | T2 |
| R4 | Chuỗi dài không dấu cách; dấu chồng Ở Ặ Ỷ ở tiêu đề lớn | Không tràn ngang (`scrollWidth ≤ clientWidth`), dấu không bị cắt (`line-height` ≥ 1.15, không `overflow-hidden` trên heading) | T5 (`shoot.mjs` báo), T6 (mở ảnh xem) |
| R5 | Canvas editor hẹp hơn cửa sổ | Lưới FeatureGrid đổi cột theo bề rộng khối, không theo cửa sổ | T6 (class `@`-prefixed, không còn `md:`/`lg:` trong layout khối) + nghiệm thu tay |
| R6 | SSR ↔ hydrate | Không cảnh báo hydration; snapshot đổi đúng chỗ đã giải thích | T4, T7 ([ssr-hydrate.node.test.tsx](../../../packages/builder-renderer/tests/ssr-hydrate.node.test.tsx)) |
| R7 | Gộp class `vs-*` | Không dùng `tailwind-merge` cho class `vs-*` (2.x không biết utility tuỳ biến) — `cx()` = `clsx` thuần, primitives không nhận `className` đè lên thuộc tính đã quản | T2 |
| R8 | Chữ trắng trên ảnh Hero01, `overlayOpacity` 0 | Vẫn đọc được: lớp phủ gradient tối thiểu dưới chữ; đo tương phản tay trên ảnh chụp | T6 |

## 8. Sơ đồ file

```text
packages/theme-engine/
  src/tailwind.css                      (mới — @theme inline vs-*, token khung)
  src/tailwind-css.test.ts              (mới)
packages/builder-components/
  package.json                          (+ class-variance-authority, clsx; + script new:block)
  meta/shell-props.ts                   (mới — shellProps(), SHELL_PROP_NAMES)
  meta/shell-props.test.ts              (mới)
  registry/*.manifest.ts                (13 — spread shellProps, usesProps)
  registry.lock.json                    (registry:lock)
  generated/**                          (gen:registry — không sửa tay)
  scripts/new-block.ts                  (mới) · scripts/new-block.test.ts (mới)
  src/primitives/                       (mới)
    cx.ts, shell-values.ts, shell-context.tsx, block-shell.tsx, container.tsx, stack.tsx, grid.tsx,
    typography.tsx (Heading, Text, RichText, Eyebrow), block-header.tsx, button.tsx, card.tsx,
    media.tsx, overlay.tsx, badge.tsx, chrome-shell.tsx, index.ts
    primitives.node.test.tsx, block-shell.node.test.tsx
  src/shell-coverage.node.test.tsx      (mới)
  src/fixtures.ts                       (mới — gom mọi *.fixtures.ts; KHÔNG export từ index.ts)
  src/<comp>/<comp>.fixtures.ts         (mới ×13)
  src/<comp>/*.tsx                      (bọc BlockShell ×13; Hero, FeatureGrid dựng lại)
  src/section/section-style.ts          (xoá — thay bằng BlockShell)
  src/inspector/Inspector.tsx           (color-token có "Theo nền trang")
  src/theme-vars.node.test.tsx          (đọc fixtures, guard nhận vs-*)
  tests/schema-equivalence.test.ts      (+ ca prop khung)
  tests/fixtures/tree/valid-shell-props.json (mới — FE + BE cùng đọc)
  CLAUDE.md                             (invariant 11–14 + trỏ lab)
packages/builder-renderer/
  src/site-layout.tsx                   (ChromeShell + Container)
  src/site-layout.test.tsx, tests/__snapshots__/*  (cập nhật có chủ đích)
apps/web/src/styles/app.css, apps/portal/src/styles/app.css   (@import cầu nối)
apps/lab/                               (mới)
  package.json, index.html, vite.config.ts, tsconfig.json, CLAUDE.md, .gitignore (.shots/)
  src/main.tsx, src/app.tsx, src/toolbar.tsx, src/route.ts, src/lab-context.tsx, src/themes.ts, src/styles/app.css
  src/route.test.ts
  public/samples/*.svg
  scripts/shoot.mjs, scripts/contact-sheet.mjs
backend/tests/ComponentSchemaTests/PropsSchemaEquivalenceTests.cs   (+ ca prop khung)
eslint.config.mjs                       (+ block apps/lab)
tools/docs/check-docs.mjs               (+ apps/lab/CLAUDE.md vào SCAN_ROOTS)
DesignIdeal/DECISIONS.md                (#124–#127)
```

## 9. Session S0: Nền + Registry

### T1: Cầu nối theme ↔ Tailwind (bước 1)

`packages/theme-engine/src/tailwind.css`:
```css
@theme inline {
  --color-vs-primary: var(--vs-color-primary, #7c3aed);   /* … đủ 7 colorKeys, fallback = defaults */
  --font-vs-heading: var(--vs-font-heading, …);  --font-vs-body: var(--vs-font-body, …);
  --radius-vs: var(--vs-radius, 0.5rem);  --shadow-vs: var(--vs-shadow, …);
  --text-vs-display: calc(clamp(2.25rem, 1.6rem + 3cqi, 3.75rem) * var(--vs-font-scale, 1));
  /* --text-vs-h1/h2/h3/body/small tương tự, kèm --text-vs-*--line-height */
}
:root { --vs-gutter: clamp(1rem, 4vw, 2rem); --vs-content-md: 48rem; --vs-content-lg: 64rem; --vs-content-xl: 80rem;
        --vs-stack-sm: .75rem; --vs-stack-md: 1.5rem; --vs-stack-lg: 2.5rem; }
```
- [x] Test trước `packages/theme-engine/src/tailwind-css.test.ts`: (a) mỗi `colorKeys` của `config/theme-tokens.json` có
      đúng một `--color-vs-<kebab>` với fallback = `defaults.colors[key]`; (b) font/radius/shadow fallback =
      `defaultThemeVars`; (c) mọi `--text-vs-*` nhân `var(--vs-font-scale`; (d) không định nghĩa `--color-primary`,
      `--color-background`… (không đụng chrome portal); (e) compile thử bằng `@tailwindcss/node` một chuỗi có
      `bg-vs-primary text-vs-h2 @container @3xl:grid-cols-3` ⇒ CSS có các rule tương ứng (nếu API compile không ổn định
      thì thay (e) bằng `pnpm --filter @vsite/portal build` + kiểm CSS output, ghi lại trong changelog)
- [x] FAIL → viết `tailwind.css` → PASS (`pnpm --filter @vsite/theme-engine test`)
- [x] `@import` vào `apps/web/src/styles/app.css`, `apps/portal/src/styles/app.css` (sau `@import 'tailwindcss'`)
- [x] `pnpm --filter @vsite/web build && pnpm --filter @vsite/portal build` xanh
- [x] Commit `feat(theme-engine): cầu nối theme ↔ Tailwind namespace vs-* (WEBSITE-010 T1, #125)`

### T2: Primitives (bước 2)

Thêm dep `class-variance-authority`, `clsx` vào `builder-components` (cùng version `packages/ui`). `cx()` = `clsx` thuần (R7).

`BlockShell` (khung 3 lớp kiểu VSite):
```tsx
<BlockShell background={…} paddingY={…} maxWidth={…} defaultMaxWidth="xl" as="section"
            media={<Media …/>} overlay={<Overlay opacity={35}/>} tone="inverse" minHeight="hero">
  {children}
</BlockShell>
// ⇒ <section data-vs-shell data-vs-depth="0" class="relative isolate @container/block" style="background-color:…;padding-block:…">
//      [lớp media absolute inset-0 -z-10] → <Container width=…>{children}</Container>
//    </section>
```
- Lớp 1 nền: `background` hợp lệ ⇒ `style.backgroundColor = colorVar(key)`; trống/lạ ⇒ không style.
- Lớp 2 media + overlay (tuỳ chọn).
- Lớp 3 `Container`: depth 0 ⇒ gutter + `max-width` theo `maxWidth ?? defaultMaxWidth`; `full` ⇒ không giới hạn, vẫn gutter
  trừ khi khối tự xin `bleed` (Hero01 ảnh tràn).
- `ShellContext`: `BlockShell` cung cấp `depth + 1` cho con. Depth ≥ 1: `paddingY` trống ⇒ `none`; gutter chỉ khi có
  `background`/`media`.
- Bảng giá trị: `shell-values.ts` là `const` object + union (#19): `PADDING_Y = { none: '0', sm: calc(gap*.4), md:
  calc(gap*.7), lg: gap }`, `MAX_WIDTH = { md: 'max-w-(--vs-content-md)', lg: …, xl: …, full: '' }`.

Các primitive khác (props tối thiểu, chỉ thêm khi T6 cần):

| Primitive | API chính |
|---|---|
| `Container` | `width: 'md'\|'lg'\|'xl'\|'full'`, `gutter?: boolean` |
| `Stack` | `gap: 'sm'\|'md'\|'lg'`, `align?` |
| `Grid` | `cols: 1..6` → container query: 1 cột; `@xl:` 2; `@3xl:` 3; `@5xl:` 4–6 (mốc theo phát hiện 6) |
| `Heading` / `Text` / `RichText` / `Eyebrow` | `level`, `size: 'display'\|'h1'\|'h2'\|'h3'`, `tone: 'default'\|'muted'\|'inverse'`; `RichText` = `sanitizeRichText(html, profile)`; `overflow-wrap:anywhere`, `text-wrap:balance` cho heading |
| `BlockHeader` | `eyebrow?`, `heading?`, `intro?` (richText `inline`), `align`; tất cả trống ⇒ `null` |
| `Button` / `ButtonGroup` | `variant: 'solid'\|'outline'\|'inverse'`, `size: 'md'\|'lg'`, `link` ⇒ `ctx.resolveUrl`; không `label` ⇒ `null`; `min-h-11` (44px) |
| `Card` | `padding: 'md'\|'lg'`, `interactive?` — viền `border-vs-border`, nền `bg-vs-surface`, `rounded-vs`, `shadow-vs` |
| `Media` | `image`, `preset`, `ratio: '16/9'\|'4/3'\|'1/1'\|'3/4'`, `fit`; ảnh qua `ctx.resolveImage`; thiếu ảnh ⇒ ô placeholder trong editor, `null` trên site |
| `Overlay` | `opacity` 0–80 + gradient tối thiểu dưới chữ (R8) |
| `Badge` | `tone` |
| `ChromeShell` | `as: 'header'\|'footer'`, dùng `Container` mặc định (`xl` + gutter) |

- [x] Test trước `src/primitives/block-shell.node.test.tsx` (`renderToStaticMarkup`, môi trường node):
  - depth 0, props trống ⇒ có `@container`, padding = `--vs-section-gap`, gutter, `max-w-(--vs-content-xl)`, **không**
    `background-color`
  - `background: 'surface'` ⇒ `background-color:var(--vs-color-surface, #f9fafb)`
  - `paddingY` `none/sm/md/lg` ⇒ 0 / 40% / 70% / 100%; `maxWidth` `md/lg/xl/full`
  - R3: `background: 'muted' | '#ff0000' | 'url(x)'`, `paddingY: 'huge'`, `maxWidth: 'xxl'` ⇒ như trống, chuỗi lạ không có
    trong HTML
  - R2: `BlockShell` trong `BlockShell` ⇒ con có `data-vs-depth="1"`, không padding, không gutter; con có `background` ⇒ có
    gutter + padding trong
  - `defaultMaxWidth="full"` ⇒ không class max-w
- [x] Test trước `src/primitives/primitives.node.test.tsx`: `Grid cols` ⇒ đúng class `@`-prefix, không có `md:`/`lg:`;
      `Button` không label ⇒ `''`, có `target` ⇒ `href` từ ctx mock, có `min-h-11`; `Media` thiếu ảnh ⇒ `''` trên site,
      placeholder khi `editing`; `BlockHeader` trống ⇒ `''`, intro chứa `<script>` bị sanitize; `Heading` có
      `overflow-wrap`; không primitive nào ra class chrome (`STATIC_CHROME_CLASSES`)
- [x] FAIL → hiện thực → PASS (`pnpm --filter @vsite/builder-components test`)
- [x] `pnpm --filter @vsite/builder-components lint typecheck` xanh (lint bắt `window`/`document`, enum)
- [x] Export primitives qua `src/index.ts` (`builder-renderer` cần `ChromeShell`, `Container`); cập nhật
      `tests/public-exports.test.ts` nếu nó liệt kê export
- [x] Commit `feat(builder-components): primitives BlockShell + bộ khung giao diện (WEBSITE-010 T2, #124, #125)`

### T3: Prop khung trong Registry (bước 3) → **Gate 1**

`meta/shell-props.ts`:
```ts
export const SHELL_PROP_NAMES = ['background', 'paddingY', 'maxWidth'] as const;
export function shellProps(opts: { maxWidthDefault: 'xl' | 'full' }) { return { background: {…}, paddingY: {…}, maxWidth: {…} } satisfies Record<…, PropDef>; }
```
Giá trị theo data-needs §1, group `Khung`, `order` 1–3, `since: '1.0.0'` (theo quy ước WEBSITE-009: trước production mọi
prop mới vẫn `1.0.0`), `editableInSystemPage: false`.

- [x] Test trước `meta/shell-props.test.ts`: 13 manifest đều có 3 prop với kind/options **giống hệt nhau** (so sâu, kể cả
      Section); mọi variant có 3 tên trong `usesProps` (trừ `Section02` không có `maxWidth`); không prop khung nào trong
      `requiresProps`; group = `Khung`
- [x] Test trước: `tests/fixtures/tree/valid-shell-props.json` — mỗi type một node có đủ 3 prop (FE
      `fixtures-tree.test.ts` + BE `PageTreeValidatorTests` tự đọc mọi `*.json` trong thư mục, [TreeFixtures.cs:29](../../../backend/tests/IntegrationTests/Website/TreeFixtures.cs#L29)); cập nhật `README.md` của thư mục fixture
- [x] Test trước: `tests/schema-equivalence.test.ts` + [PropsSchemaEquivalenceTests.cs](../../../backend/tests/ComponentSchemaTests/PropsSchemaEquivalenceTests.cs) — Hero `paddingY: 'none'` hợp lệ, `paddingY: 'huge'` không hợp lệ (Zod ≡ JSON Schema)
- [x] Spread `...shellProps(...)` vào 12 manifest; Section: **thêm** option `none`, `md` (paddingY) và `md`, `full`
      (maxWidth), đổi group sang `Khung`, bỏ `default: 'background'` — Section dùng chính `shellProps()` để không có
      bản sao
- [x] `pnpm gen:registry` (gồm `check-additive`) xanh → `pnpm registry:lock`
- [x] `pnpm --filter @vsite/builder-components test typecheck` + `pnpm --filter @vsite/portal test` (Inspector có nhóm
      mới — test portal đếm field có thể đổi) + `dotnet test backend/tests/ComponentSchemaTests` +
      `dotnet test backend/tests/IntegrationTests --filter PageTreeValidatorTests`
- [x] Viết `Docs/tasks/WEBSITE-010/registry-diff.md`: diff `registry.lock.json` theo type, bảng 3 prop, câu hỏi còn lại
      (nếu có), xác nhận "không chạm OpenAPI, BE không đổi code"
- [x] Commit `feat(registry): 3 prop khung chung cho 13 khối (WEBSITE-010 T3, #124)`
- [x] **DỪNG — Gate 1.** (người duyệt 2026-12-03) Gửi người `registry-diff.md`. Không sang T4 khi chưa có "duyệt".

## 10. Session S1: Áp khung + lab (mở SAU Gate 1)

Trước khi bắt đầu: cập nhật `brief.md` mục "Sau Gate 1" nếu người đổi gì ở cổng.

### T4: Bọc 13 khối bằng `BlockShell` (bước 4)

Đổi cơ học, chưa làm đẹp: gốc mỗi variant → `BlockShell` nhận 3 prop; **bỏ padding/bề rộng gốc cũ** (phát hiện 3);
`BlockShell` đặt **sau** nhánh `return null` (R1); `EmptyBlockHint` trong editor cũng nằm trong `BlockShell`.
Section01 = `BlockShell` (`defaultMaxWidth: 'xl'`), Section02 = `BlockShell maxWidth="full"`; xoá `section-style.ts`.
Hero01 ảnh nền chuyển vào lớp media (giữ nguyên chữ/nút — làm đẹp ở T6).

- [x] Test trước `src/shell-coverage.node.test.tsx`: mọi key `registryMap` render ca mặc định ⇒ phần tử gốc có
      `data-vs-shell`; Hero/CtaBand không có class max-w khi trống; khối khác có `max-w-(--vs-content-xl)`
- [x] Test trước (R1): Gallery, FeatureGrid, Steps, Testimonials, Stats, Faq props rỗng trên site ⇒ `''`
- [x] Test trước (R2) qua `RenderTree`: `Section01 > RichText01` ⇒ RichText không padding; `Hero01` ở gốc ⇒ có padding
- [x] Đổi guard [theme-vars.node.test.tsx:90-92](../../../packages/builder-components/src/theme-vars.node.test.tsx#L90-L92):
      "đọc biến `--vs-*`" chấp nhận `var(--vs-` **hoặc** class `*-vs-*`; ca Section đổi theo Q1 (trống/`muted` ⇒ không
      `background-color`)
- [x] Inspector `color-token`: option đầu "Theo nền trang" (value `''` ⇒ `onChange(undefined)`, như ô số
      [Inspector.tsx:214](../../../packages/builder-components/src/inspector/Inspector.tsx#L214)); test ở `Inspector.test.tsx`
- [x] FAIL → hiện thực → PASS. `pnpm test` toàn monorepo; snapshot `builder-renderer` cập nhật bằng `-u`, ghi trong
      changelog từng chỗ đổi và vì sao
- [x] Test portal editor xanh (chạy riêng `-editor-*` nếu timeout khi song song — xem brief "Môi trường")
- [x] Commit `refactor(builder-components): mọi khối bọc BlockShell (WEBSITE-010 T4, #124)`

### T5: `apps/lab` + `shoot.mjs` (bước 5)

- Vite 8 + React 19 + Tailwind 4 (cùng version `apps/portal`), `@source` packages, `@import` cầu nối theme. Hash route
  `#/c/{Type}/{Variant}/{fixture}?theme=a|b&frame=375|768|1440|narrow&editing=0|1&nested=0|1` và `#/all?...`.
- Render qua `RenderTree` với cây `{ id:'root', type:'Page', children:[node] }` (nested=1 ⇒ bọc trong `Section01`) +
  `RenderContextProvider` mock (`resolveImage` → `/samples/{ratio}.svg`, `resolveUrl` → `#`) + `themeStyle(preset)`.
- Khung `narrow` = cột 360px giữa trang 1440px (mô phỏng khối trong cột hẹp / canvas hẹp).
- Fixtures: `src/<comp>/<comp>.fixtures.ts` cho cả 13 (ca `default` = `CASES` hiện tại); Hero + FeatureGrid đủ ca biên
  (data-needs §3). `src/fixtures.ts` gom lại; `theme-vars.node.test.tsx` đọc từ đây thay `CASES`.
- `scripts/shoot.mjs`: dựng Vite server bằng API, Playwright (Chromium, devDep pin version chính xác) chụp
  variant × fixture × khung × theme vào `apps/lab/.shots/` (gitignore); đo `scrollWidth > clientWidth` ở `html` và mỗi
  `[data-vs-shell]`; gom console error/warning; ghi `report.json`; sinh `contact-sheet.html` (lưới ảnh, ô đỏ khi có lỗi).
  Cờ `--only Hero,FeatureGrid`, `--frames`, `--themes`. Thoát mã ≠ 0 khi có tràn ngang hoặc console error.
- [x] Test trước `apps/lab/src/route.test.ts`: parse/serialize hash route; giá trị lạ ⇒ mặc định
- [x] Test trước: mọi key `registryMap` có ≥1 fixture (ở `builder-components`, thay assert "đủ 21 variant" của `CASES`)
- [x] Lint block `apps/lab/**`: cấm `@vsite/builder-core`, `@vsite/api-sdk`
- [x] `pnpm --filter @vsite/lab exec playwright install chromium` (tải trình duyệt một lần)
- [x] `pnpm --filter @vsite/lab dev` mở được; `node apps/lab/scripts/shoot.mjs --only Hero,FeatureGrid` ra ảnh + contact
      sheet; **mở vài ảnh ra xem** để chắc chụp đúng
- [x] `apps/lab/CLAUDE.md` (cách chạy, thêm fixture, đọc report) + thêm vào `SCAN_ROOTS` của
      [check-docs.mjs:19-21](../../../tools/docs/check-docs.mjs#L19-L21)
- [x] Commit `feat(lab): apps/lab dựng/xem/chụp component (WEBSITE-010 T5, #126)`

### T6: Làm đẹp Hero + FeatureGrid bằng primitives (bước 6)

Không đổi manifest (contract đã khoá ở Gate 1). Hero01: `BlockShell` media = ảnh cover + `Overlay`, `tone="inverse"`,
`minHeight` hero, `Eyebrow` + `Heading size="display"` + `Text` + `ButtonGroup`. Hero02: `Grid` 1 → 2 cột `@3xl`, ảnh qua
`Media ratio="4/3"`. FeatureGrid: `BlockHeader` + `Grid cols={columns}` + `Card` + (`Icon` | `Media`).

Vòng (tối đa 3): dựng → `shoot.mjs --only Hero,FeatureGrid` → **mở ảnh ra xem thật** (Read từng ảnh 375/768/1440/narrow ×
2 theme) → nghi thì đo `getComputedStyle`/bounding box bằng Playwright → sửa. Ghi mỗi vòng thấy gì, sửa gì vào changelog.

- [x] Test trước: `hero.test.tsx`, `feature-grid.test.tsx` cập nhật có chủ đích (selector mới); thêm ca: không còn class
      `md:`/`lg:` trong layout (R5); nút ≥ `min-h-11`; Hero01 `overlayOpacity: 0` vẫn có gradient dưới chữ (R8)
- [x] FAIL → hiện thực → PASS
- [x] `shoot.mjs` không báo tràn ngang, không console error
- [x] Đo tương phản chữ trắng trên ảnh mẫu sáng nhất với `overlayOpacity` 0 và 35 (ghi số đo vào changelog)
- [x] **Gửi người `contact-sheet.html`** (Artifact hoặc đường dẫn file) — dừng chờ người duyệt hình trước khi sang T7
- [x] Commit `feat(builder-components): Hero + FeatureGrid dựng lại bằng primitives (WEBSITE-010 T6)`

### T7: Header/Footer dùng `ChromeShell` (bước 7)

`SiteLayout` header/footer: nội dung trong `ChromeShell` → `Container` mặc định (`xl` + gutter) ⇒ mép logo/menu/footer
thẳng với mép nội dung khối. Giữ nguyên `NAV_CSS` và `@media (max-width:767px)` của menu
([site-layout.tsx:112](../../../packages/builder-renderer/src/site-layout.tsx#L112)) — đó là viewport thật.

- [x] Test trước `site-layout.test.tsx`: header và footer chứa phần tử có cùng class max-width + gutter với
      `BlockShell` mặc định; menu vẫn có `<details>` mobile; không `window`/`document`
- [x] FAIL → hiện thực → PASS; snapshot `ssr-hydrate.node.test.tsx` cập nhật có chủ đích
- [x] Lab: thêm route `#/site` (SiteLayout + vài khối) để chụp 375/1440 xem mép thẳng
- [x] Commit `refactor(builder-renderer): SiteLayout dùng ChromeShell, thẳng mép với khối (WEBSITE-010 T7)`

### T8: `pnpm new:block` + tài liệu + changelog (bước 8)

`packages/builder-components/scripts/new-block.ts <Type>`: kiểm tên PascalCase chưa tồn tại → sinh
`registry/<kebab>.manifest.ts` (stub có `...shellProps({ maxWidthDefault: 'xl' })`, `description` giữ chỗ dạng câu
"Dùng khi … Không dùng khi …" để người sửa), `src/<kebab>/<Type>01.tsx` (gốc `BlockShell` + `BlockHeader` +
`EmptyBlockHint`), `<kebab>.fixtures.ts`, `<kebab>.test.tsx`. Đường dẫn qua `scripts/lib/paths.ts` để test chạy trên
bản sao tạm (invariant 2 package).

- [x] Test trước `scripts/new-block.test.ts` (thư mục tạm): sinh đủ 4 file; manifest qua `manifestSchema`; tên trùng hoặc
      không PascalCase ⇒ thoát lỗi, không ghi file
- [x] FAIL → hiện thực → PASS; script `new:block` ở package + root
- [x] `packages/builder-components/CLAUDE.md` thêm invariant: (11) mọi variant gốc là `BlockShell`; (12) style chỉ qua
      primitives/`vs-*`, không hardcode màu/cỡ chữ/khoảng cách; (13) layout trong khối dùng container query, không
      `md:`/`lg:`; (14) khối mới bắt đầu bằng `pnpm new:block`, xem trong `apps/lab` — có ghi cơ chế máy giữ từng điều
- [x] `changelog.md` (DoD) — gồm vòng T6, snapshot đổi, số đo tương phản
- [x] Commit `docs(WEBSITE-010): new:block, invariant khung, changelog (WEBSITE-010 T8)`

## 11. Đóng task (trước Gate 2)

- [x] `pnpm typecheck && pnpm lint && pnpm test` toàn monorepo; `dotnet test backend/tests/ComponentSchemaTests`
- [ ] Smoke app thật (**chưa chạy được** — không Redis/Docker daemon, portal cần đăng nhập; xem changelog §11): `apps/web` render trang mẫu, Playwright bắt console — không cảnh báo hydration; Portal editor kéo
      cửa sổ hẹp/rộng ⇒ lưới FeatureGrid đổi cột theo canvas
- [x] `Docs/DOCKER-TEST-DEBT.md`: đọc; task không có test Testcontainers mới (dự kiến không ghi gì, nói rõ trong changelog)
- [x] `change-reviewer` toàn nhánh → `review.md` (kèm "Ma sát quy trình")
- [x] #124–#127 → trạng thái thật ("đã code, chờ Gate 2"; chốt lại sau Gate 2) ở `DECISIONS.md` theo kết quả Gate 2

## 12. Giả định tôi đã tự đặt (chưa hỏi, cần duyệt)

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| A1 | Nhóm Inspector tên **"Khung"**, và Section cũng chuyển 3 prop từ "Hiển thị" sang "Khung" | Một chỗ cho cùng 3 field ở mọi khối; `group` không nằm trong lock nên không phải thay đổi contract | Đổi chuỗi `group` trong `shell-props.ts` |
| A2 | `since: '1.0.0'` cho prop mới, không bump | WEBSITE-009 thêm `eyebrow`/`cta2` vẫn `1.0.0`; `since` chỉ là chuỗi, lock không so | Đổi một hằng trong `shell-props.ts` |
| A3 | Khối lồng (depth ≥ 1): trống ⇒ không padding/gutter; `paddingY` tường minh ⇒ theo giá trị; có `background` ⇒ thêm gutter + padding trong `sm` | Plan nguồn nói "không chồng", chưa nói khi người đặt tường minh | Sửa bảng ánh xạ ở `block-shell.tsx` |
| A4 | Key màu lạ/cũ (`muted`, `foreground`) ⇒ trong suốt (trước đây Section quy về `background` — nhìn như nhau ở gốc trang) | Khớp Q1 "trống = trong suốt" | Quy về `background` như cũ |
| A5 | Màu nền theo prop vẫn đi inline `colorVar()`; chỉ style tĩnh dùng class `vs-*` | Class động `bg-vs-${key}` buộc viết tay danh sách màu thứ hai để Tailwind quét được | Thêm bảng class + test khớp `colorKeys` |
| A6 | Không dùng `tailwind-merge` trong primitives (`cx` = `clsx`) | R7 | Thêm `extendTailwindMerge` khai nhóm `vs-*` |
| A7 | Mốc container query cho `Grid`: 2 cột từ `@xl` (36rem), 3 từ `@3xl` (48rem), 4+ từ `@5xl` (64rem) | Phát hiện 6 | Đổi hằng trong `grid.tsx` |
| A8 | Không thêm Radix, Motion trong task này | Không primitive nào trong phạm vi cần tương tác/animation; `Reveal` làm khi khối đầu tiên cần | Thêm khi T6 thấy cần — báo người trước |
| A9 | Ảnh mẫu của lab là SVG tự vẽ (gradient + hình khối) theo các tỉ lệ preset, không ảnh chụp thật | Không có nguồn ảnh có license sẵn trong repo | Người cung cấp vài ảnh thật cho `apps/lab/public/samples/` |
| A10 | Ca biên đầy đủ chỉ cho Hero + FeatureGrid; 11 khối kia chỉ ca `default` (= `CASES` cũ) | Khớp phạm vi thí điểm | Thêm ca ở task làm đẹp từng khối |
| A11 | Tải Chromium cho Playwright (~150 MB) một lần trên máy này | `shoot.mjs` cần trình duyệt thật | Dùng Chrome cài sẵn qua `channel: 'chrome'` |
| A12 | T6 dừng chờ người duyệt contact sheet rồi mới sang T7 | "Đẹp" là phán đoán của người; sửa sau T7/T8 tốn hơn | Bỏ điểm dừng, chỉ gửi contact sheet rồi đi tiếp |
| A13 | Không nạp font của theme trong task này (phát hiện 8) | Ngoài phạm vi khung; cần quyết định tự host font | Thêm task nạp font trước khi làm đẹp hàng loạt |
| A14 | `src/fixtures.ts` **không** export từ `src/index.ts`; lab import theo đường dẫn file | Fixture không được lọt vào bundle `apps/web` | Tách entry riêng trong `package.json` `exports` |

## 13. Verification tổng

- `pnpm gen:registry` (gồm `check-additive`) xanh; `registry.lock.json` cập nhật qua `pnpm registry:lock`.
- `pnpm typecheck && pnpm lint && pnpm test` toàn monorepo; snapshot SSR đổi đúng chỗ ghi trong changelog.
- `dotnet test backend/tests/ComponentSchemaTests` + `PageTreeValidatorTests` xanh với fixture `valid-shell-props.json`.
- Test lồng: Hero ở gốc có padding/gutter; RichText trong Section01 không chồng padding.
- `pnpm --filter @vsite/lab dev` mở được; `shoot.mjs --only Hero,FeatureGrid` ra ảnh × 4 khung × 2 theme, `report.json`
  không tràn ngang, không console error; người đã xem contact sheet.
- `apps/web` SSR trang mẫu: không cảnh báo hydration. Portal editor: lưới đổi cột theo canvas.
