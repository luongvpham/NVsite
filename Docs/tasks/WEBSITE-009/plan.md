# WEBSITE-009 — Thư viện component đợt 2, phần 1 (Bước C1)

> **Đã code — Gate 2 đóng 2026-12-03** (người duyệt cả G1–G7 ở §12; changelog: `changelog.md`)
>
> **Lane B + cổng Registry.**
> - Chạm Component Registry: 7 type mới, Hero thêm prop, field `variant.description`, và config mới `config/icon-set.json`.
> - **Không** chạm OpenAPI, không Gate 1. BE tự nhận component mới qua file generated (§2), chỉ sửa một file test BE.
> - Cổng: duyệt Registry cuối S0 → Gate 2. Tuần tự S0 (Registry) → S1 (FE).
>
> **Người thực thi dùng skill:** `superpowers:subagent-driven-development` hoặc
> `superpowers:executing-plans`. Mỗi bước có checkbox `- [ ]`.

**Mục tiêu:** Chủ shop có thêm các khối nội dung tĩnh thường gặp ở trang giới thiệu để kéo-thả. Mỗi component và
variant có mô tả "khi nào nên dùng" để AI ghép trang (A2, A3) chọn đúng. Gộp các lỗi editor còn nợ từ WEBSITE-007.
**Spec:** `DesignIdeal/step.md` §C · **Quyết định liên quan:** #23, #43, #96, #107 _(bổ sung khi khảo sát)_

## 1. Yêu cầu (đã chốt với người 2026-12-02)

- **Người dùng / vai trò:** chủ shop (`Owner`) dựng trang trong editor Portal. Khách xem site công khai (`apps/web`).
  Gián tiếp: AI ghép trang ở A2/A3 đọc `description`.
- **Tách Bước C:**
  - **C1 (task này, WEBSITE-009):** các khối tĩnh, không cần hạ tầng mới:
    - lưới thẻ (icon/ảnh + tiêu đề + mô tả)
    - chia đôi ảnh–chữ
    - các bước
    - dải kêu gọi hành động (CTA)
    - lời chứng thực (Testimonials do shop tự nhập, **không phải** `Review`)
    - chỉ số
    - FAQ
    - mở rộng `Hero` (nhãn nhỏ, nút thứ hai)
  - Cũng thuộc C1: quy ước `description` cho AI và field mới `variant.description`.
  - **C2 (task sau):** các khối cần nhúng hoặc JS phía client: video (prop whitelist, chỉ nhận ID), bản đồ, slide ảnh,
    before/after.
  - **Dời sang M2:** "Giờ mở cửa" và "Liên hệ". Hai khối này bind vào Hồ sơ shop (địa chỉ, toạ độ, giờ), mà Hồ sơ shop
    chỉ có ở M2 ([step.md:281](../../../DesignIdeal/step.md#L281)). `Shop` hiện chưa có các field đó
    ([Shop.cs:47-66](../../../backend/src/Vsite.Domain/Shop/Entities/Shop.cs#L47-L66)).
- **Gộp nợ WEBSITE-007** ([changelog.md:176-190](../WEBSITE-007/changelog.md#L176-L190)):
  - #1 lỗi publish chỉ ra đúng khối
  - #2 khối rỗng cao 0px trên canvas
  - #4 CSS menu
  - #3 đã đóng ở CATALOG-001 F3. #5 đã được chấp nhận như hiện tại.
- **Xong nghĩa là:**
  - Dựng được phần lớn một trang giới thiệu tham chiếu chỉ bằng kéo-thả, trừ các khối thuộc C2 và M2.
  - Mọi component mới qua snapshot SSR↔CSR.
  - `check-additive` xanh.
  - Mọi variant, kể cả 6 component cũ, có `description`.
- **Không làm trong task này:** video, bản đồ, slide, before/after (C2) · Giờ mở cửa, Liên hệ (M2) · `ContactForm` (M3)
  · `ServiceList`/`PriceTable`/`ServiceGroupTabs` và nguồn menu `serviceGroup:{id}` (C2)
  · ảnh preview `.webp` thật (G1).

## 2. Hiện trạng (khảo sát 2026-12-02)

Đường dẫn ngắn gọn: `bc/` = `packages/builder-components/`, `portal/` = `apps/portal/src/components/website/`.

| Khả năng | Trạng thái | Ở đâu | Ghi chú bằng lời thường |
|---|---|---|---|
| Kiểu prop `list` (cho FAQ, các bước, chỉ số, thẻ) | ✅ có | [prop-kinds.ts:101-107](../../../packages/builder-components/meta/prop-kinds.ts#L101-L107) | Có `itemProps`, `minItems`/`maxItems`. Danh sách lồng danh sách bị cấm, nhưng `group` trong item thì được. Gallery đang dùng |
| Tập 12 kiểu prop đóng | ✅ có | [prop-kinds.ts:130-143](../../../packages/builder-components/meta/prop-kinds.ts#L130-L143) | C1 không cần kiểu thứ 13 |
| Mô tả variant | ❌ chưa có | [manifest-schema.ts:150-158](../../../packages/builder-components/meta/manifest-schema.ts#L150-L158) | Zod `variantDefSchema` không có `description`. Phải thêm vào cả Zod lẫn interface (`:246-254`) |
| Lock bảo vệ Registry | ✅ có | `bc/scripts/lib/lock-snapshot.ts:95-110, 129-236` | Lock không chụp `description`, nên thêm field không cần đổi lock. Type, variant hay prop mới thì phải chạy `pnpm registry:lock` |
| BE nhận component mới | ✅ tự động | [Vsite.Api.csproj:48-86](../../../backend/src/Vsite.Api/Vsite.Api.csproj#L48-L86) · [PageTreeValidator.cs:305-313](../../../backend/src/Vsite.Application/Website/Validation/PageTreeValidator.cs#L305-L313) | BE đọc file `generated/*.json` qua link csproj. Không có danh sách component viết tay ⇒ **không cần code BE** |
| OpenAPI liệt kê component | ✅ không liệt kê | `contracts/openapi/website.v1.json` | `tree`/`snapshot` là `JsonElement` ⇒ **không chạm contract API, không Gate 1** |
| Inspector theo kiểu prop | ✅ chung | `bc/scripts/gen-registry.ts:404-417` | Component mới không cần code Inspector |
| Inspector lọc theo variant | 🟡 | [editor-shell.tsx:374](../../../apps/portal/src/components/website/editor-shell.tsx#L374) | Hiện **mọi** prop của type, không lọc theo `usesProps` của variant đang chọn |
| Repeater (sửa danh sách) | 🟡 tối thiểu | [Inspector.tsx:321-364](../../../packages/builder-components/src/inspector/Inspector.tsx#L321-L364) | Không đổi thứ tự được. Nút "+ Thêm" bỏ qua `itemLabel`. Không chặn `min`/`maxItems`. Item lồng không nhận đường dẫn lỗi |
| Chọn icon | 🟡 stub | [Inspector.tsx:287-300](../../../packages/builder-components/src/inspector/Inspector.tsx#L287-L300) | Ô gõ tay tên icon lucide |
| Palette | ✅ chung | [component-palette.tsx:34-61](../../../apps/portal/src/components/website/component-palette.tsx#L34-L61) | Duyệt qua manifest, hiện `variant.label`. Chỗ hiện `description` |
| Ảnh preview variant | ❌ chưa có | [manifest-schema.ts:153](../../../packages/builder-components/meta/manifest-schema.ts#L153) | `preview` bắt buộc khai nhưng không có file `.webp` nào và không gì đọc tới |
| Khối mới thả | — | [new-node.ts:22-24](../../../packages/builder-core/src/tree/new-node.ts#L22-L24) | Khối mới thả không có props nào ⇒ mọi component phải hiện được khi props rỗng |
| Test SSR↔CSR | ✅ có | `packages/builder-renderer/tests/ssr-hydrate*.test.tsx` · [site-app.tsx:1-20](../../../packages/builder-renderer/tests/helpers/site-app.tsx#L1-L20) | Fixture `valid-*.json` liệt kê bằng tay |
| Cổng phủ test theo variant | ✅ có | `bc/src/theme-vars.node.test.tsx:40-70` | Có variant mới thì phải thêm ca, và component phải dùng `var(--vs-*)` |
| Mẫu commit "thêm component" | ✅ | `e344515` (ServiceHighlight, 11 file) | Gồm manifest, `src/manifests.ts`, stub, lock, cùng các test `op-rules`, `public-exports`, `schema-equivalence`, `gen-registry`, `theme-vars` và `PropsSchemaEquivalenceTests.cs` |
| Nợ 007 #1 | ❌ | [publish-errors.tsx:52-57](../../../apps/portal/src/components/website/publish-errors.tsx#L52-L57) | Chỉ in `message`. Bộ dò đường dẫn → khối đã có sẵn cho lỗi autosave ở [map-tree-errors.ts:12-42](../../../apps/portal/src/lib/autosave/map-tree-errors.ts#L12-L42), dùng lại được |
| Nợ 007 #2 | ❌ | [editor-canvas.tsx:174-205](../../../apps/portal/src/components/website/editor-canvas.tsx#L174-L205) | `CanvasNode` là một `div` trơn, không có chiều cao tối thiểu. `RichText01` rỗng thì ra `div` rỗng. Mẫu `EmptyBindingHint` khi `ctx.editing` dùng lại được |
| Nợ 007 #4 | 🟡 | [site-layout.tsx:41-99](../../../packages/builder-renderer/src/site-layout.tsx#L41-L99) | CSS thuần trong `NAV_CSS`. Desktop mở menu con bằng hover/focus-within, mobile dùng `<details>`, breakpoint 767px |

### Phát hiện khi khảo sát

- **Lỗi có sẵn:** `Hero.subtitle` khai là `richText` profile `inline` ([hero.manifest.ts:46-50](../../../packages/builder-components/registry/hero.manifest.ts#L46-L50)), nhưng `Hero01`/`Hero02` in nó như chữ thường ([Hero01.tsx:21](../../../packages/builder-components/src/hero/Hero01.tsx#L21), [Hero02.tsx:17](../../../packages/builder-components/src/hero/Hero02.tsx#L17)) ⇒ HTML từ Lexical hiện thô thành chữ trên site. Sửa trong C1 vì đằng nào cũng chạm Hero.
- Profile sanitize được viết cứng ở từng component (vd. `RichText01.tsx:9`), không gì kiểm nó khớp manifest. Lỗi Hero ở trên cũng do đây mà lọt.
- `src/manifests.ts` liệt kê manifest bằng tay, có test giữ. Danh sách fixture SSR cũng viết tay.
- Kiểu `icon` (`set: 'lucide'`, [prop-kinds.ts:66-69](../../../packages/builder-components/meta/prop-kinds.ts#L66-L69)) chưa
  component nào dùng. `lucide-react` chưa là dependency của `builder-components`.
- BE kiểm prop bắt buộc lúc publish: `list` rỗng tính là thiếu
  ([RequiredPropsChecker.cs:88-105](../../../backend/src/Vsite.Application/Website/Publishing/RequiredPropsChecker.cs#L88-L105)).
  **Không** kiểm field bên trong item, nên một câu FAQ để trống câu hỏi vẫn publish được (xem R3).

## 3. Flow

```text
Flow 1: Chủ shop thả một khối mới (vd. FAQ) và điền nội dung
1. Palette hiện khối + variant, có mô tả     🟡 component-palette.tsx:34-61 — thêm variant.description
2. Thả ⇒ node không props                     ✅ new-node.ts:22-24
3. Canvas hiện khung gợi ý, không cao 0px     ❌ editor-canvas.tsx:174-205 (nợ 007 #2) + component rỗng khi ctx.editing
4. Inspector chỉ hiện prop của variant        ❌ editor-shell.tsx:374 — lọc theo usesProps
5. Thêm/sửa/đổi thứ tự câu hỏi (repeater)     🟡 Inspector.tsx:321-364 — thêm đổi thứ tự, itemLabel, min/max, lỗi ở item con
6. Chọn icon (lưới thẻ)                       ❌ Inspector.tsx:287-300 — lưới chọn từ bộ icon đóng
7. Autosave ⇒ BE validate theo Registry       ✅ tự động (tree-rules.json, props-schemas.json)
```

```text
Flow 2: Publish khi khối thiếu nội dung bắt buộc
1. BE trả lỗi có path JSON Pointer             ✅ RequiredPropsChecker.cs
2. Hộp publish nói "Khối n · {nhãn} — thiếu {prop}" + nút "Chọn khối"   ❌ publish-errors.tsx:52-57 (nợ 007 #1),
                                               dùng lại map-tree-errors.ts:12-42
```

```text
Flow 3: Khách xem site
1. SSR render component mới                   ❌ component + snapshot SSR↔CSR
2. Item thiếu field hiển thị (vd. câu hỏi rỗng) ⇒ bỏ item đó; list rỗng sau lọc ⇒ không render khối (như #121)
3. Hero hiện subtitle đúng định dạng          ❌ sửa lỗi có sẵn (sanitize profile inline)
4. Menu: typography, dropdown, mobile         🟡 site-layout.tsx:41-99 (nợ 007 #4)
```

## 4. Đã chốt trong session lập plan

| # | Chốt | Ai chốt |
|---|---|---|
| #122 | Mọi variant bắt buộc có `description` theo quy ước "khi nào dùng / khi nào không"; đưa vào `ai-tool-schema.json` | người |
| #123 | Bộ icon đóng, một nguồn ở `config/icon-set.json`; codegen sinh enum; renderer chỉ import icon trong bộ | người |
| — | Khung Registry ở bảng dưới (giới hạn chi tiết duyệt lại ở cổng Registry cuối S0) | người |
| — | Tách Bước C thành C1 (task này) và C2. C2 gồm video, bản đồ, slide ảnh, before/after, `ServiceList`/`PriceTable`/`ServiceGroupTabs` và nguồn menu `serviceGroup:{id}` | người |
| — | Giờ mở cửa và Liên hệ bind vào Hồ sơ shop ⇒ dời sang M2 | người |
| — | Thêm field `variant.description` (khi nào nên dùng) | người |
| — | 1–2 variant mỗi khối mới | người |
| — | Nâng repeater + bộ icon chọn sẵn | người |
| — | Gộp nợ WEBSITE-007 #1, #2, #4 | người |
| — | Task ID `WEBSITE-009` | người |
| — | Sửa lỗi Hero subtitle và lọc Inspector theo `usesProps` | agent (việc phụ) |

### Bản phác Registry (người duyệt khung 2026-12-02; chi tiết duyệt ở cổng Registry cuối S0)

Mọi prop đều mới (additive). `description` ở cấp component và cấp variant viết theo quy ước ở dưới.

| Type (category) | Variant | Props | Bắt buộc khi publish |
|---|---|---|---|
| `FeatureGrid` (Content) — lưới thẻ | `FeatureGrid01` thẻ icon · `FeatureGrid02` thẻ ảnh | `heading` text 120 · `intro` richText inline 300 · `columns` select 2/3/4 (mặc định 3) · `items` list 1–12 { `icon` icon · `image` image `800x600,cover` · `title` text 80 · `description` richText inline 300 · `link` link } | `items` |
| `ImageText` (Content) — chia đôi ảnh–chữ | `ImageText01` ảnh trong khung · `ImageText02` ảnh tràn nửa khối | `heading` text 120 · `body` richText basic 2000 · `image` image `1200x1200,inside` (02 phủ kín nửa khối bằng CSS `object-fit: cover`, không thêm preset) · `imagePosition` select trái/phải · `cta` group { label, target } | `image`, `body` |
| `Steps` (Content) — các bước | `Steps01` dọc, đánh số · `Steps02` hàng ngang | `heading` · `intro` · `items` list 1–8 { `title` text 80 · `description` richText inline 300 } | `items` |
| `CtaBand` (Content) — dải kêu gọi | `CtaBand01` nền màu theme · `CtaBand02` ảnh nền | `heading` text 120 · `text` richText inline 300 · `cta` group · `cta2` group · `image` image `1600x600,cover` (02) | `heading`, `cta` |
| `Testimonials` (Social) — lời chứng thực (shop tự nhập, **không phải `Review`**) | `Testimonials01` lưới thẻ · `Testimonials02` trích dẫn lớn xếp dọc | `heading` · `items` list 1–12 { `quote` text 500 nhiều dòng · `name` text 80 · `role` text 80 · `avatar` image `96x96,cover` } | `items` |
| `Stats` (Content) — chỉ số | `Stats01` | `heading` · `items` list 1–6 { `value` text 20 ("10+", "98%") · `label` text 60 } | `items` |
| `Faq` (Content) — hỏi đáp | `Faq01` accordion bằng `<details>` (không JS, isomorphic) | `heading` · `intro` · `items` list 1–30 { `question` text 200 · `answer` richText basic 2000 } | `items` |
| `Hero` (mở rộng) | cả `Hero01`, `Hero02` | thêm `eyebrow` text 60, `cta2` group. **Không** thêm vào `requiresProps` (breaking) | không đổi |

Tổng cộng 12 variant mới. Ảnh preview `.webp` vẫn chỉ khai đường dẫn: hiện không gì đọc file preview, nên ảnh thật để Bước 11 làm.

**Quy ước `description`** (component và variant, 1–2 câu, tiếng Việt):
- Câu 1: **khi nào nên dùng**, nói theo mục đích trang. Ví dụ: "Dùng để trả lời các thắc mắc thường gặp trước khi khách đặt lịch".
- Câu 2: **khi nào không nên dùng / nên dùng khối nào thay**. Ví dụ: "Nhiều hơn 10 câu thì tách thành trang riêng".
- Variant bắt buộc có `description` ⇒ thêm cả cho 6 component cũ. Test codegen chặn variant thiếu `description`.
- `description` của variant được đưa vào `generated/ai-tool-schema.json` (cho A2/A3).

## 5. Trình tự session

- **S0 — Registry (R1–R4):** chỉ manifest, codegen, config, lock và stub. Kết thúc bằng **cổng duyệt Registry**: người
  đọc diff manifest, `registry.lock.json` và `config/icon-set.json`. Registry là contract, nên phải duyệt trước khi
  component thật dựa vào nó.
- **S1 — FE (F1–F9):** component thật, Inspector, editor, nợ 007, nghiệm thu tay. Kết thúc bằng review toàn nhánh +
  Gate 2.
- Một nhánh `feature/WEBSITE-009` từ `master`. Không có session BE riêng.

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| Registry additive-only (#43): không thêm prop vào `requiresProps` của variant cũ | `check-additive.ts` + `registry.lock.json` | R4 |
| Mọi variant có `description` (#122) | Zod `variantDefSchema` (bắt buộc) + test `gen-registry.test.ts` | R1 |
| Icon chỉ trong bộ đóng (#123) | enum sinh từ `config/icon-set.json` → Zod + JSON Schema; test FE + `PropsSchemaEquivalenceTests.cs` | R2 |
| Renderer isomorphic, không `window`/`document` (#23); FAQ không JS | ESLint `no-restricted-globals` + snapshot SSR↔CSR | F1–F4 |
| Component dùng màu/font theme `var(--vs-*)` | `src/theme-vars.node.test.tsx` (cổng `CASES`) | F1–F4 |
| richText render qua `sanitizeRichText` đúng profile trong manifest | test từng component: HTML có `<script>` ⇒ bị lọc; profile khớp manifest | F1–F4 |
| Testimonials **không phải `Review`**: không đọc dữ liệu đánh giá, không có số sao "thật" | review (từ vựng CLAUDE.md root) | F3 |
| `packages/` không import `apps/`; `builder-renderer` không import `builder-core` | lint có sẵn | mọi task |
| Không sửa tay `generated/**` | hook `guard-write.mjs` | mọi task |

## 7. Review focus — lỗi dễ lọt khi spec im lặng

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | Khối mới thả, props rỗng | Editor: khung gợi ý cao tối thiểu, chọn và xoá được. Site: không render (`null`), không để lại khoảng trống | F1–F3 (ca rỗng), F6 |
| R2 | List có item nhưng item thiếu field hiển thị chính (FAQ không có câu hỏi, Stats không có `value`) | Site bỏ item thiếu field chính. Còn 0 item ⇒ không render khối. Editor vẫn hiện item với chữ gợi ý | F1–F3 |
| R3 | Publish với item rỗng bên trong list | Hiện tại BE **cho qua** (chỉ kiểm list rỗng). Giữ nguyên: R2 lo phần hiển thị, không thêm kiểm BE ở task này | F2 (test site bỏ item) |
| R4 | Tree cũ hoặc AI ghi icon không có trong bộ | Lưu bị 422 `PROP_INVALID` đúng path. Renderer gặp tên lạ (dữ liệu cũ) ⇒ bỏ icon, không ném lỗi | R2, F1 |
| R5 | Đổi variant `FeatureGrid01` → `02` khi item đã có `icon` | Dữ liệu giữ nguyên. Variant 02 bỏ qua `icon`. Inspector lọc prop cấp đầu theo `usesProps`, item con hiện đủ | F5 |
| R6 | Repeater ở `maxItems` / xoá tới dưới `minItems` | Nút "Thêm" tắt ở max. Xoá item cuối vẫn cho (publish sẽ báo thiếu), không chặn cứng | F5 |
| R7 | Lỗi publish có path trỏ node không còn trong tree hiện tại | Hiện `message` như cũ, không có nút "Chọn khối", không ném lỗi | F7 |
| R8 | Hero subtitle cũ là chuỗi thường (không HTML) | Render như văn bản, không mất chữ. Thẻ ngoài profile `inline` ⇒ bị lọc | F4 |

## 8. Sơ đồ file

```text
config/icon-set.json                                        (mới, R2)
packages/builder-components/
  meta/manifest-schema.ts · meta/prop-kinds.ts              (R1, R2)
  scripts/gen-registry.ts                                   (R1 ai-tool-schema, R2 enum icon)
  registry/{feature-grid,image-text,steps,cta-band,testimonials,stats,faq}.manifest.ts   (mới, R3)
  registry/{hero,section,rich-text,gallery,service-grid,service-highlight}.manifest.ts   (R1 description; hero R3)
  registry.lock.json                                        (R4)
  src/manifests.ts · src/theme-vars.node.test.tsx
  src/{feature-grid,image-text,steps,cta-band,testimonials,stats,faq}/*.tsx   (R3 stub → F1–F3 thật)
  src/shared/empty-block-hint.tsx · src/shared/icon.tsx    (mới, F1)
  src/hero/Hero01.tsx · Hero02.tsx                          (F4)
  src/inspector/Inspector.tsx · IconPicker.tsx (mới)        (F5)
  tests/{gen-registry,op-rules,public-exports,schema-equivalence,config-files,manifests}.test.ts
  tests/fixtures/tree/valid-c1-blocks.json                  (mới)
packages/builder-renderer/
  src/site-layout.tsx                                       (F8)
  tests/helpers/site-app.tsx · tests/ssr-hydrate*.test.tsx · __snapshots__
apps/portal/src/components/website/
  component-palette.tsx · editor-canvas.tsx · editor-shell.tsx · publish-errors.tsx
backend/tests/ComponentSchemaTests/PropsSchemaEquivalenceTests.cs   (R2/R4)
```

## 9a. Session S0: Registry

### R1: `variant.description` bắt buộc (#122)
Thêm `description: z.string().min(1)` vào `variantDefSchema` ([manifest-schema.ts:150-158](../../../packages/builder-components/meta/manifest-schema.ts#L150-L158))
và vào interface `VariantDef` (`:246-254`). `generateAiToolSchema` (`scripts/gen-registry.ts:569`) đưa `description` của
từng variant vào schema. Viết `description` cho 6 component cũ và các variant của chúng theo quy ước §4.
- [x] Test trước `tests/gen-registry.test.ts`: variant thiếu `description` ⇒ codegen fail · `ai-tool-schema.json` có `description` của mỗi variant
- [x] FAIL → hiện thực → PASS (`pnpm --filter @vsite/builder-components test`)
- [x] `pnpm gen:registry` không báo lock thay đổi (lock không chụp `description`)
- [x] Commit `feat(registry): variant.description bắt buộc + mô tả cho AI (#122)`

### R2: Bộ icon đóng (#123)
`config/icon-set.json` = `{ "set": "lucide", "icons": [ ...khoảng 40 tên PascalCase của lucide-react ] }`, chọn theo lĩnh vực
spa/salon/phòng khám (vd. `Sparkles`, `Scissors`, `Heart`, `Leaf`, `Stethoscope`, `Clock`, `Phone`, `MapPin`, `ShieldCheck`, `Star`).
Codegen: kiểu `icon` sinh `z.enum([...])` (thay `z.string()` ở `gen-registry.ts:258`) và `enum` trong JSON Schema
(`:337`), nên BE nhận enum mà không cần code. Đọc file theo mẫu `image-presets.json` (hard-fail nếu thiếu file hoặc tên
trùng). Thêm `lucide-react` vào `builder-components` với version chính xác.
- [x] Test trước (ca `schema-equivalence.test.ts` thật và ca icon `PropsSchemaEquivalenceTests.cs` chuyển sang R3 khi FeatureGrid có prop icon thật; R2 thay bằng `tests/icon-set.test.ts` đột biến trên bản sao): `tests/config-files.test.ts` (file hợp lệ, không trùng, mọi tên có trong `lucide-react`) · `tests/schema-equivalence.test.ts` (icon lạ ⇒ Zod và JSON Schema cùng từ chối) · ca icon trong `PropsSchemaEquivalenceTests.cs`
- [x] FAIL → hiện thực → PASS (`pnpm --filter @vsite/builder-components test`, `dotnet test backend/tests/ComponentSchemaTests`)
- [x] Commit `feat(registry): bộ icon đóng config/icon-set.json (#123)`

### R3: 7 manifest mới + mở rộng Hero
Theo bảng §4, theo mẫu commit `e344515`: manifest → `src/manifests.ts` → stub `src/{kebab}/{Variant}.tsx` cho từng
variant (khung tối thiểu, dùng `var(--vs-*)`) → ca `CASES` ở `theme-vars.node.test.tsx` → danh sách type trong
`tests/op-rules.test.ts:24,35` và `tests/public-exports.test.ts:83`. Hero: thêm `eyebrow`, `cta2` vào `props` và
`usesProps` của cả hai variant, **không** vào `requiresProps`. Mọi richText khai `profile` có trong
`config/sanitize-profiles.json`, mọi image khai preset có trong `config/image-presets.json`.
- [x] Test trước: `tests/gen-registry.test.ts` (describe cho mỗi type mới: requiresProps ⊆ usesProps, `maxItems` đúng bảng) · `tests/manifests.test.ts` · fixture `tests/fixtures/tree/valid-c1-blocks.json` (mỗi variant mới một node, props đủ) qua `fixtures-tree.test.ts`
- [x] FAIL → hiện thực → PASS · `pnpm gen:registry` xanh
- [x] Commit `feat(registry): FeatureGrid, ImageText, Steps, CtaBand, Testimonials, Stats, Faq + Hero eyebrow/cta2 (WEBSITE-009)`

### R4: Lock + kết thúc S0
- [x] `pnpm registry:lock` → `check-additive` xanh, không vi phạm (chỉ type/variant/prop mới)
- [x] BE: `PropsSchemaEquivalenceTests.cs` có ca cho type mới · `dotnet test backend/tests/ComponentSchemaTests` xanh
- [x] `pnpm build && pnpm test` xanh
- [x] `changelog.md` mục S0 · **dừng chờ người duyệt Registry** (manifest, lock, icon-set, câu chữ `description`)
- [x] Commit `chore(registry): lock WEBSITE-009`

## 10. Session S1: Frontend (mở SAU khi duyệt Registry)

### F1: Hạ tầng chung + `FeatureGrid`, `ImageText`
- `src/shared/empty-block-hint.tsx`: tổng quát hoá `EmptyBindingHint` ([service-card.tsx:9-17](../../../packages/builder-components/src/service-grid/service-card.tsx#L9-L17)). Có `ctx.editing` thì hiện khung gợi ý "{nhãn khối} — thêm nội dung ở bảng bên phải", không thì `null`.
- `src/shared/icon.tsx`: map tên → component lucide, import riêng từng icon trong bộ (#123). Tên lạ ⇒ `null` (R4).
- `FeatureGrid01/02`, `ImageText01/02` thật.
- [x] Test trước `src/feature-grid/feature-grid.test.tsx`, `src/image-text/image-text.test.tsx`: props rỗng (site `null`, editor gợi ý) · item thiếu `title` bị bỏ (R2) · icon lạ không ném lỗi (R4) · richText sanitize đúng profile · link qua `resolveUrl`
- [x] Snapshot SSR↔CSR: thêm fixture vào [site-app.tsx:1-20](../../../packages/builder-renderer/tests/helpers/site-app.tsx#L1-L20), cập nhật `__snapshots__`
- [x] Commit `feat(builder-components): FeatureGrid + ImageText (WEBSITE-009)`

### F2: `Steps`, `CtaBand`, `Stats`
- [x] Test trước như F1, thêm: `Stats` bỏ item thiếu `value` · `CtaBand02` không có ảnh thì về nền màu như 01 · `CtaBand` chỉ có `cta2` thì vẫn hiện nút
- [x] SSR↔CSR · Commit `feat(builder-components): Steps + CtaBand + Stats (WEBSITE-009)`

### F3: `Testimonials`, `Faq`
`Faq01` dùng `<details>/<summary>`, không state React (#23). `Testimonials` chỉ đọc props, không đụng `Review`.
- [x] Test trước: FAQ không có `useState`/`onClick`; item thiếu `question` bị bỏ (R2); answer sanitize profile `basic` · Testimonials không có `avatar` thì hiện chữ cái đầu của `name`
- [x] SSR↔CSR · Commit `feat(builder-components): Testimonials + Faq (WEBSITE-009)`

### F4: Hero `eyebrow`/`cta2` + sửa `subtitle`
`subtitle` render qua `sanitizeRichText(subtitle, 'inline')` ([Hero01.tsx:21](../../../packages/builder-components/src/hero/Hero01.tsx#L21), [Hero02.tsx:17](../../../packages/builder-components/src/hero/Hero02.tsx#L17)).
- [x] Test trước: subtitle `<b>x</b>` ⇒ in đậm, không in thô · chuỗi thường giữ nguyên (R8) · `<script>` bị lọc · có `eyebrow`, `cta2` thì hiện; thiếu thì không có thẻ rỗng
- [x] Snapshot Hero cũ: đổi **chỉ** do sửa subtitle (ghi lý do trong commit)
- [x] Commit `fix(builder-components): Hero subtitle render richText + eyebrow/cta2 (WEBSITE-009)`

### F5: Inspector — lọc `usesProps`, repeater, chọn icon
- [editor-shell.tsx:374](../../../apps/portal/src/components/website/editor-shell.tsx#L374): lọc field cấp đầu theo `usesProps` của variant đang chọn (R5). Prop ngoài `usesProps` vẫn giữ trong dữ liệu.
- Repeater ([Inspector.tsx:321-364](../../../packages/builder-components/src/inspector/Inspector.tsx#L321-L364)): nút lên/xuống, nhãn "+ Thêm {itemLabel}", tắt nút ở `maxItems` (R6), truyền `invalidPaths` cho item con.
- `IconPicker.tsx` thay ô gõ tay (`:287-300`): lưới icon từ `config/icon-set.json`, có ô lọc theo tên, nút "Bỏ icon".
- [x] Test trước `Inspector.test.tsx`: đổi thứ tự ⇒ op `update` mảng đúng thứ tự · max ⇒ nút tắt · lỗi `/items/2/question` tô đúng item · IconPicker chỉ hiện icon trong bộ · test portal: đổi variant FeatureGrid 01→02 ẩn ô icon, dữ liệu còn
- [x] Commit `feat(inspector): repeater đổi thứ tự + IconPicker + lọc usesProps (WEBSITE-009, #123)`

### F6: Palette có mô tả + khối rỗng thấy được (nợ 007 #2)
- [component-palette.tsx:34-61](../../../apps/portal/src/components/website/component-palette.tsx#L34-L61): hiện `variant.description` (dòng phụ hoặc tooltip).
- `CanvasNode` ([editor-canvas.tsx:174-205](../../../apps/portal/src/components/website/editor-canvas.tsx#L174-L205)): `min-height` (vd. 48px) + viền nét đứt khi khối render rỗng. `RichText01`/`Gallery01` dùng `empty-block-hint` khi `ctx.editing`.
- [x] Test trước: RichText rỗng và Gallery không ảnh trên canvas ⇒ có phần tử nhìn thấy, click chọn được, xoá được · palette hiện description
- [x] Commit `fix(portal): khối rỗng chọn được trên canvas + mô tả variant ở palette (WEBSITE-007 #2)`

### F7: Lỗi publish chỉ đúng khối (nợ 007 #1)
[publish-errors.tsx:52-57](../../../apps/portal/src/components/website/publish-errors.tsx#L52-L57): dùng lại
[map-tree-errors.ts:12-42](../../../apps/portal/src/lib/autosave/map-tree-errors.ts#L12-L42) để dò `path` → node. Hiện
"Khối {n} · {nhãn manifest} — thiếu “{nhãn prop}”" + nút "Chọn khối" (chọn node, đóng hộp). Path không tìm thấy node ⇒
in `message` như cũ (R7).
- [x] Test trước `publish-dialog.test.tsx`: lỗi có path ⇒ đúng tên khối + prop · bấm "Chọn khối" ⇒ node được chọn · path mồ côi ⇒ không có nút, không ném lỗi
- [x] Commit `fix(portal): lỗi publish chỉ đúng khối (WEBSITE-007 #1)`

### F8: CSS menu (nợ 007 #4)
`NAV_CSS` ở [site-layout.tsx:76-99](../../../packages/builder-renderer/src/site-layout.tsx#L76-L99): typography theo token, dropdown có
bóng/viền/khoảng cách, mobile `<details>` có icon mở/đóng và vùng chạm ≥ 44px. Giữ CSS thuần, không JS.
- [x] Snapshot SSR cập nhật (chỉ đổi CSS) · test menu sẵn có xanh
- [x] Người xem tay ở F9 (desktop + mobile)
- [x] Commit `style(builder-renderer): trau chuốt menu (WEBSITE-007 #4)`

### F9: Nghiệm thu tay với app thật
Dựng một trang "Giới thiệu" tham chiếu khoảng 10 section **chỉ bằng kéo-thả**: Hero (eyebrow + 2 nút) → FeatureGrid01 →
ImageText01 → Steps → Stats → Testimonials → ImageText02 → FAQ → CtaBand02 → ServiceGrid. Publish rồi xem site.
- [x] Mọi khối vừa thả đều thấy, chọn và xoá được khi còn rỗng
- [x] Publish khi thiếu nội dung ⇒ lỗi chỉ đúng khối, "Chọn khối" hoạt động
- [x] Site: đúng nội dung; FAQ mở/đóng được khi tắt JS; xem tốt ở mobile; menu đẹp ở desktop và mobile
- [x] Hero subtitle không còn HTML thô

## 11. Đóng task (trước Gate 2)
- [ ] `change-reviewer` toàn nhánh → `review.md` (kèm "Ma sát quy trình")
- [ ] `changelog.md` đủ S0 + S1 (DoD). Không có test Testcontainers mới ⇒ ghi rõ ở changelog, vẫn đọc `Docs/DOCKER-TEST-DEBT.md`
- [ ] Viết đè `DesignIdeal/step.md` §C theo cách tách: C1 xong; C2 gồm video, bản đồ, slide, before/after, `ServiceList`/`PriceTable`/`ServiceGroupTabs`, menu `serviceGroup`; Giờ mở cửa/Liên hệ chuyển vào dòng M2. Sửa `00-INDEX` §3 dòng C và §4 dòng `step.md` C (thay chứ không chồng)
- [ ] #122, #123 sang ✅ kèm test giữ
- [ ] `Docs/tasks/WEBSITE-007/changelog.md` feedback #1, #2, #4 trỏ sang WEBSITE-009

## 12. Giả định tôi đã tự đặt

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| G1 | Không làm ảnh preview `.webp` thật, vẫn chỉ khai đường dẫn | Không gì đọc file preview (§2). Ảnh thật hợp làm ở Bước 11, khi có template mẫu để chụp | Thêm task chụp ảnh và kiểm file tồn tại trong codegen |
| G2 | Item thiếu field chính ⇒ site bỏ item, BE vẫn cho publish (R2, R3) | Theo mẫu "dữ liệu thiếu thì ẩn" của #121; không mở rộng `RequiredPropsChecker` vào trong list | Thêm `requiredItemProps` vào manifest (đổi Registry) + kiểm ở BE |
| G3 | `ImageText` dùng một preset `1200x1200,inside` cho cả 2 variant | Một prop chỉ có một preset; `object-fit` lo phần cắt | Thêm preset mới vào `config/image-presets.json` |
| G4 | `Testimonials`, `Stats` dùng `text` thường (không richText) | Ít cần định dạng, giảm rủi ro HTML | Đổi kind sau này là breaking ⇒ phải tạo variant mới |
| G5 | Lọc Inspector theo `usesProps` chỉ áp cho prop cấp đầu | `usesProps` chỉ khai ở cấp đầu | Cần `usesProps` lồng (đổi schema) |
| G6 | Dòng CATALOG-001 "chờ Gate 2" ở `step.md`/`00-INDEX` do người tự sửa, không thuộc task này | Là việc đóng task khác | Gộp vào bước đóng §11 |
| G7 | Danh sách khoảng 40 icon cụ thể do người thực thi chọn ở R2; người duyệt ở cổng Registry | Danh sách chi tiết không đổi kiến trúc | Người sửa danh sách ở cổng Registry |

## 13. Verification tổng
- `pnpm gen:registry` + `pnpm registry:lock` không tạo diff; `check-additive` xanh
- `pnpm build && pnpm test` xanh; `pnpm check:docs` xanh
- `dotnet test backend/tests/ComponentSchemaTests` xanh
- F9 đạt với app thật

- `DesignIdeal/00-INDEX.md` §3 dòng 9 và tiêu đề `step.md` §9 vẫn ghi CATALOG-001 "chờ Gate 2", trong khi nhánh đã merge
  vào `master` (PR #34, `7b3d3c9`). Cần người xác nhận Gate 2 đã đóng rồi sửa hai chỗ này. Task này không sửa.
