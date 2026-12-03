# WEBSITE-009 — changelog (Bước C1: thư viện component đợt 2, phần 1)

> Trạng thái: **XONG — Gate 2 đóng 2026-12-03.** S0 (Registry) người duyệt cổng Registry 2026-12-03; S1 (FE) F1–F8 xong, nghiệm thu tay F9 với app thật người duyệt 2026-12-03. Review toàn nhánh: [`review.md`](review.md).
> Plan: `plan.md` (duyệt 2026-12-02) · quyết định #122, #123.

## S0 — Registry (R1–R4)

### Đã làm

- **R1 — `variant.description` bắt buộc (#122).**
  - Thêm `description: z.string().min(1)` vào `variantDefSchema` và vào interface `VariantDef` (`meta/manifest-schema.ts`).
  - `generateAiToolSchema` thêm map cấp đầu `variantDescriptions: { [variantKey]: description }` vào `generated/ai-tool-schema.json`. Map này đặt cạnh `aiSummaryTemplates`, cũng khoá theo `variant.key`.
  - Viết `description` cho 8 variant của 6 component cũ. Viết lại cả 6 `description` cấp component theo quy ước 2 câu, vì bản cũ chỉ có 1 câu.
  - Test (`tests/gen-registry.test.ts`, đột biến trên bản sao tạm):
    - variant thiếu hoặc rỗng `description` thì codegen fail;
    - mọi variant có description trong ai-tool-schema;
    - tập key khớp `variant.enum`.
  - Cập nhật fixture của `meta/manifest-schema.test.ts`, vì field mới là bắt buộc.
- **R2 — Bộ icon đóng (#123).**
  - Thêm `config/icon-set.json`: `set: "lucide"`, 39 icon.
  - `gen-registry` đọc file theo mẫu `image-presets.json`. Hard-fail khi thiếu file, JSON hỏng, `set` sai, danh sách rỗng hoặc tên trùng.
  - Kiểu `icon` giờ sinh `z.enum([...])` ở Zod và `{ type: "string", enum: [...] }` ở JSON Schema, sinh độc lập theo #60. BE nhận enum qua `props-schemas.json`, không cần code BE và không cần link csproj.
  - Thêm `lucide-react` **1.86.0** (version chính xác) vào `builder-components`.
  - Thêm biến môi trường chỉ dùng cho test, `VSITE_ICON_SET_FILE` (`scripts/lib/paths.ts`), cùng cơ chế với `VSITE_REGISTRY_DIR`.
  - Test:
    - `tests/config-files.test.ts`: file hợp lệ, không trùng, mọi tên đều được `lucide-react` export.
    - `tests/icon-set.test.ts` (mới, chạy đột biến): Zod và JSON Schema cùng từ chối icon lạ hoặc sai hoa thường, cùng nhận icon trong bộ; các ca hard-fail.
- **R3 — 7 type mới + mở rộng Hero.**
  - Thêm 7 type `FeatureGrid`, `ImageText`, `Steps`, `CtaBand`, `Testimonials`, `Stats`, `Faq`, tổng cộng 12 variant, đúng bảng §4.
  - Hero thêm `eyebrow` (text 60) và `cta2` (group, cùng shape với `cta`) vào `props` và `usesProps` của Hero01 và Hero02, **không** thêm vào `requiresProps`.
  - Mỗi variant có một file stub `src/{kebab}/{Variant}.tsx` dùng chung khung `src/block-stub.tsx`. Khung này chỉ dùng `var(--vs-*)`, render được khi props rỗng, không dùng window, document hay state.
  - Cập nhật `src/manifests.ts`, `CASES` ở `theme-vars.node.test.tsx` (thêm ca props rỗng), `op-rules`, `public-exports` và `manifests.test.ts`.
  - `gen-registry.test.ts` có một bảng test đối chiếu category, variant, requiresProps ⊆ usesProps và min/max từng list với bảng §4.
  - Thêm fixture `tests/fixtures/tree/valid-c1-blocks.json`. FE chạy nó qua `fixtures-tree.test.ts`, BE qua `PageTreeValidatorTests`.
  - Test icon trên registry thật:
    - `schema-equivalence.test.ts`: `NotARealIcon` bị cả Zod lẫn JSON Schema từ chối, `Sparkles` được cả hai nhận.
    - `PropsSchemaEquivalenceTests.cs` thêm `C1Blocks_ValidateLikeZod` với 25 ca: icon, `columns`, `maxItems` của từng type, Hero `eyebrow`/`cta2`.
  - Sửa câu chữ 3 component cũ theo review R1:
    - ServiceHighlight01 rút còn 2 câu.
    - Gallery01 bỏ lý do "khổ không đồng đều", vì code không đỡ lý do này.
    - RichText01 trỏ sang ImageText01.
  - Sửa FeatureGrid02 theo review R3: bỏ ví dụ "gói dịch vụ", vì ví dụ đó mâu thuẫn với câu "liệt kê dịch vụ thì dùng Lưới dịch vụ".
- **R4 — Lock và kiểm tra.**
  - `pnpm registry:lock` báo "đã khớp, không đổi nội dung", vì lock đã cập nhật ở R3.
  - `check-additive` OK.
  - Lock chỉ thêm, không xoá dòng nào: 7 type và `Hero.eyebrow`, `Hero.cta2`.

### Commit

| Commit | Nội dung |
|---|---|
| `fea6ede` | docs(WEBSITE-009): plan Bước C1 + #122 #123 |
| `3362702` | feat(registry): variant.description bắt buộc + mô tả cho AI (#122) |
| `236bece` | feat(registry): bộ icon đóng config/icon-set.json (#123) |
| `69a2688` | fix(registry): lint require-await trong gen-registry.test (lỗi lint do R1 gây ra) |
| `d2563e8` | chore(registry): gitignore thư mục tạm icon-set test |
| `e7bbf62` | feat(registry): FeatureGrid, ImageText, Steps, CtaBand, Testimonials, Stats, Faq + Hero eyebrow/cta2 (kèm `registry.lock.json`) |
| `37627ba` | fix(registry): mô tả FeatureGrid02 không gợi ý liệt kê dịch vụ |
| _(commit này)_ | chore(registry): lock WEBSITE-009 (changelog + tick plan; lock không đổi) |

Mỗi task có review riêng (spec + chất lượng). Cả R1, R2 và R3 đều được duyệt. Các lỗi Minor đã sửa trong các commit fix ở bảng trên.

### Kết quả test (2026-12-03, HEAD `37627ba`)

| Lệnh | Kết quả |
|---|---|
| `pnpm registry:lock` / `pnpm gen:registry` / `check-additive` | OK; lock không đổi |
| `pnpm build` | 4/4 task xanh |
| `pnpm test` (lần 1) | **portal 2 fail, đều timeout 5000 ms**: `-editor-theme` "đang tải…" và `-editor-publish` "theme còn thay đổi chưa lưu…". Các package khác xanh |
| `pnpm --filter @vsite/portal test` (chạy riêng) | 456/456. Hai test trên mất khoảng 2,5 s |
| `pnpm test` (lần 2) | Xanh hết: builder-components 695 (2 skip) · portal 456 · web 282 · builder-core 139 · builder-renderer 44 · theme-engine 49 · api-sdk 29 · shared 10 |
| `dotnet test backend/tests/ComponentSchemaTests` | 60/60 |
| `dotnet test backend/vsite.sln` (Docker có, Testcontainers chạy thật) | Architecture 22/22 · ComponentSchema 60/60 · Integration 1225/1226 (1 skip) |
| `pnpm check:docs` | OK |

Ghi chú môi trường khi chạy test:
- Tiến trình `Vsite.Api` (PID 20840) do người chạy đang khoá `backend/src/Vsite.Api/bin`. Agent không tắt nó, mà chạy BE với `--artifacts-path .superpowers/be-artifacts`.
- Thư mục artifacts phải nằm **trong** repo, vì test BE tìm repo root bằng cách đi ngược lên tìm `pnpm-workspace.yaml`. Để ngoài repo thì 451 test fail giả.

**Test flake ở portal (lỗi có sẵn, không sửa ở S0):**
- Hai test đầu file của editor mất khoảng 2,5 s khi chạy riêng. Khi turbo chạy song song nhiều package, chúng vượt ngưỡng 5 s.
- Lỗi này cùng loại đã ghi ở `Docs/tasks/WEBSITE-007/review.md` mục 5 ("đáng một task riêng"). S0 không chạm portal.
- Agent không đo được trên `master` để so sánh: worktree tạm không chạy được vitest (`#module-evaluator`).
- Đề xuất: xử lý trong S1, vì F5 và F6 sửa editor, hoặc mở task riêng như WEBSITE-007 đã đề xuất.

### Docker test debt

- Máy có Docker (daemon 29.8.0). `Docs/DOCKER-TEST-DEBT.md` mục Pending đang rỗng, nên không có nợ của người khác cần chạy hộ.
- S0 không thêm test Testcontainers. Bộ BE đầy đủ đã chạy thật và xanh (bảng trên).
- Không ghi thêm gì vào file đó.

### Lệch so với plan

| # | Lệch | Lý do | Ai chốt |
|---|---|---|---|
| 1 | Ca `schema-equivalence.test.ts` trên registry thật và ca icon trong `PropsSchemaEquivalenceTests.cs` chuyển từ R2 sang R3. R2 kiểm enum bằng test đột biến (`tests/icon-set.test.ts`) | Tới R3 mới có manifest dùng `kind: "icon"` (FeatureGrid). Chỉ đổi thứ tự, không đổi thiết kế | agent (controller) |
| 2 | `registry.lock.json` được cập nhật và commit ở R3, không phải R4. Commit R4 chỉ gồm changelog và tick plan | Pre-commit chặn commit manifest mới khi lock chưa phủ; làm giống mẫu `e344515` | agent |
| 3 | 12 stub dùng chung khung `src/block-stub.tsx` (ở gốc `src/`, không phải `src/shared/`). Mỗi variant vẫn có file riêng như plan | Tránh lặp 12 khung giống nhau. **S1 (F1–F3) phải xoá `block-stub.tsx` khi thay xong mọi stub** | agent |
| 4 | Fixture `valid-c1-blocks.json` có 13 node: 12 variant mới và thêm một Hero01 có `eyebrow` và `cta2` | Phủ cả phần mở rộng Hero | agent |
| 5 | Thêm 3 commit fix ngoài 4 commit plan ghi (`69a2688`, `d2563e8`, `37627ba`) | Sửa theo review từng task | agent |
| 6 | Viết lại `description` cấp component của 6 component cũ, không chỉ thêm description cho variant | Bản cũ 1 câu, không theo quy ước #122 | agent |

### Giả định tôi đã tự đặt

| # | Giả định | Nếu sai thì |
|---|---|---|
| A1 | Mô tả variant vào `ai-tool-schema.json` dưới dạng map cấp đầu `variantDescriptions[variantKey]` (plan không nói shape) | Đổi `generateAiToolSchema`. File generated, chưa có ai đọc, đổi dễ |
| A2 | Danh sách 39 icon (G7) | Người sửa `config/icon-set.json`. Bỏ icon sau khi đã có dữ liệu dùng nó là breaking, nên chốt trước S1 |
| A3 | `FeatureGrid.columns` là `select` giá trị chuỗi `'2'/'3'/'4'` (mặc định `'3'`) theo đúng bảng §4, trong khi `Gallery` và `ServiceGrid` dùng `number` cho số cột | Đổi kind sau khi đã phát hành là breaking. **Chốt ở cổng này** |
| A4 | `ImageText.imagePosition` là `select` `left`/`right`, nhãn tiếng Việt | Đổi giá trị trước S1 |
| A5 | Hero `eyebrow`/`cta2` có `order` 5 và 6, nằm cuối Inspector. Đặt `eyebrow` lên đầu (`order` 0) thì làm vỡ 7 test portal, vốn coi ô text đầu tiên là tiêu đề | Đổi `order` và sửa test portal ở F4 |
| A6 | `Testimonials.quote` dùng option nhiều dòng sẵn có của kind `text` | — |
| A7 | `CtaBand.requiresProps` có `cta` là group. BE coi group khác null là đủ, nên `cta: {}` vẫn publish được. Không sửa BE (R3 ở §7 giữ nguyên hành vi BE); F2 sẽ ẩn nút không có `label` | Thêm kiểm field trong group (đổi `RequiredPropsChecker`) |

### Câu hỏi cho cổng Registry

> **Người duyệt 2026-12-03 ("ok. duyệt"), không yêu cầu sửa** ⇒ cả 4 câu giữ nguyên như hiện tại: `columns` là `select` chuỗi; FAQ `maxItems` 30 và câu mô tả giữ nguyên; cách gọi khối thay thế giữ dạng trộn; giữ 39 icon.


1. **`FeatureGrid.columns`** nên giữ `select` chuỗi (theo bảng) hay đổi sang `number` 2–4 như Gallery và ServiceGrid? Sau khi duyệt, đổi sẽ là breaking.
2. **FAQ:** mô tả nói "nhiều hơn 10 câu thì tách trang riêng", nhưng `maxItems` là 30. Nên hạ `maxItems` hay đổi ngưỡng trong câu?
3. **Câu "dùng khối nào thay"** đang trộn hai cách gọi: key variant (`FeatureGrid01`, `RichText01`) và nhãn component (Lưới dịch vụ, Banner đầu trang). AI (A2/A3) đọc text này, nên có cần thống nhất một cách không?
4. **Danh sách 39 icon** có cần thêm hoặc bỏ icon nào không?

## S1 — Frontend (F1–F9)

### Đã làm

- **F1 — Hạ tầng chung + `FeatureGrid`, `ImageText`.**
  - `src/shared/empty-block-hint.tsx`:
    - `EmptyBlockHint({label})`: hiện khung gợi ý "{nhãn manifest} — thêm nội dung ở bảng bên phải" khi `ctx.editing`, trả `null` trên site (R1).
    - `HintFrame` tách từ `EmptyBindingHint`; ServiceGrid01/ServiceHighlight01 dùng lại, output không đổi.
  - `src/shared/icon.tsx`: import riêng 39 icon theo tên. Test đối chiếu key với `config/icon-set.json`. Tên lạ, rỗng hoặc tên prototype (`constructor`) trả `null` (R4).
  - FeatureGrid01/02, ImageText01/02 thật, layout chung ở `*-block.tsx`.
  - Site bỏ item thiếu `title` (R2); editor vẫn hiện item với chữ gợi ý. 01 bỏ qua `image`, 02 bỏ qua `icon` (R5).
  - richText qua `sanitizeRichText` đúng profile; test đối chiếu profile và preset ảnh với manifest.
- **F2 — `Steps`, `CtaBand`, `Stats`.**
  - Stats bỏ item thiếu `value`. Steps đánh số lại sau khi bỏ item.
  - CtaBand ẩn nút không có `label` (kể cả `cta: {}`); chỉ có `cta2` vẫn hiện nút; CtaBand02 không ảnh thì về nền màu như 01.
- **F3 — `Testimonials`, `Faq`; xoá `src/block-stub.tsx`.**
  - Faq01 dùng `<details>/<summary>`, không state, có test chặn `useState`/`onClick`. `answer` profile `basic`.
  - Testimonials: `quote` là text thường, giữ xuống dòng; không đọc `Review`, không có số sao; không avatar thì hiện chữ cái đầu của `name`.
  - Ca `{}` ở `theme-vars.node.test.tsx` giờ kiểm R1 cho cả 12 variant C1.
  - Sửa a11y Steps (từ review F2): bỏ `aria-hidden` ở số thứ tự bước.
- **F4 — Hero `subtitle` + `eyebrow`/`cta2`.**
  - `subtitle` render qua `sanitizeRichText(…, 'inline')` (lỗi có sẵn: trước đây HTML hiện thô). Chuỗi thường giữ nguyên (R8).
  - Nút đầu tiên còn hiện là nút chính (áp cho cả Hero và CtaBand, sửa từ review F2).
  - Snapshot Hero cũ không đổi; chỉ snapshot `valid-c1-blocks` đổi do field mới.
- **F5 — Inspector.**
  - Lọc field cấp đầu theo `usesProps` của variant (R5); dữ liệu prop bị ẩn vẫn giữ (test autosave: PUT còn `overlayOpacity`).
  - Repeater: nút lên/xuống (một op `update` cả mảng), "+ Thêm {itemLabel}", tắt nút ở `maxItems` (R6), xoá dưới `minItems` vẫn cho, `invalidPaths` cho item con.
  - `IconPicker.tsx`: lưới 39 icon lấy từ map F1, ô lọc theo tên, nút "Bỏ icon".
  - `gen-registry.ts` đưa thêm `itemLabel`, `minItems`, `maxItems` vào `generated/property-panel.ts` (chỉ output codegen; không đổi manifest/lock).
  - **Sửa gốc test portal chập chờn** (commit riêng `39f3926`):
    - Route editor bị code-split (`autoCodeSplitting`), nên test đầu mỗi file `-editor-*` phải nạp cả cây module editor trong giới hạn 5 s.
    - `editor-helpers.ts` giờ import tĩnh editor. Thời gian test đầu: 2126 → 984 ms (`-editor-theme`), 2136 → 1053 ms (`-editor-publish`).
    - Không tăng timeout.
- **F6 — Palette + khối rỗng (nợ WEBSITE-007 #2).**
  - Palette hiện `variant.description` (dòng phụ cắt 2 dòng + tooltip, `aria-describedby`).
  - RichText01, Gallery01/02 dùng `EmptyBlockHint`: trên site không còn `div`/`figure` rỗng.
  - `CanvasNode` thêm lưới an toàn CSS `empty:min-h-12 empty:border-dashed` cho khối trả `null`.
  - FeatureGrid 0 item trong editor giữ heading/intro đã gõ, gợi ý nằm dưới (từ review F1).
- **F7 — Lỗi publish chỉ đúng khối (nợ WEBSITE-007 #1).**
  - `publish-error-target.ts` dùng lại `mapTreeErrors` + `resolvePointer`. `REQUIRED_PROP_MISSING` ⇒ "Khối {n} · {nhãn} — thiếu “{nhãn prop}”"; mã khác ⇒ tên khối + message server.
  - Nút "Chọn khối" chọn node và đóng hộp. Path mồ côi, lỗi của trang khác hoặc path cấp trang ⇒ message cũ, không nút (R7).
  - Chỉ hộp publish trong editor có tính năng này; hộp ở màn tổng quan giữ như cũ.
- **F8 — CSS menu (nợ WEBSITE-007 #4).** Chỉ sửa `NAV_CSS`, không đổi markup.
  - Desktop: padding, bo góc, hover theo màu primary, dropdown có viền, bóng và cầu nối hover, focus ring.
  - Mobile: vùng chạm ≥ 44px, nút ☰ đổi thành ✕ khi mở, mũi tên menu con xoay.
  - Transition chỉ chạy khi `prefers-reduced-motion: no-preference`; hover của nút mobile nằm trong `@media (hover:hover)`.
- **F9 — Nghiệm thu tay.**
  - App thật: API 5270, Portal 5173, web 3000.
  - Trang "Giới Thiệu" của `spa-abc` được ghi thẳng vào `page_draft` theo yêu cầu của người: 10 khối theo kịch bản, đã kiểm bằng validator tham chiếu FE. Có cố ý 1 item Stats thiếu `value` và 1 câu FAQ thiếu câu hỏi để kiểm R2.
  - **Người duyệt Gate 2 ngày 2026-12-03** ("ok. duyệt gate 2"), nói ở điểm dừng F9, **trước** review toàn nhánh §11. Review sau đó không có lỗi code chặn; Critical tài liệu và các Warning đã sửa (`be55ca4` + commit tài liệu), xem [`review.md`](review.md).

### Commit

| Commit | Nội dung |
|---|---|
| `e25480c` | feat(builder-components): FeatureGrid + ImageText (WEBSITE-009) |
| `663c5bf` | feat(builder-components): Steps + CtaBand + Stats (WEBSITE-009) |
| `a7a86e1` | feat(builder-components): Testimonials + Faq (WEBSITE-009) |
| `5ba19bb` | fix(builder-components): Hero subtitle render richText + eyebrow/cta2 (WEBSITE-009) |
| `39f3926` | fix(portal): nạp sẵn module editor trong editor-helpers (test chập chờn) |
| `36ea65b` | feat(inspector): repeater đổi thứ tự + IconPicker + lọc usesProps (WEBSITE-009, #123) |
| `a9565fe` | fix(portal): khối rỗng chọn được trên canvas + mô tả variant ở palette (WEBSITE-007 #2) |
| `b4be0a5` | fix(portal): lỗi publish chỉ đúng khối (WEBSITE-007 #1) |
| `f7ab11b` | style(builder-renderer): trau chuốt menu (WEBSITE-007 #4) |
| `9945a81` | style(builder-renderer): menu — reduced-motion + icon mở/đóng (sửa theo review F8) |

Mỗi bước có review riêng (spec + chất lượng). F1–F7 được duyệt ngay; F8 qua một vòng sửa.

### Kết quả test (2026-12-03, HEAD `9945a81`)

| Lệnh | Kết quả |
|---|---|
| `pnpm gen:registry` / `check-additive` | OK, không tạo diff |
| `pnpm build` | 4/4 xanh |
| `pnpm test` (turbo song song) | 10/10 xanh, **không còn timeout portal**: builder-components 862 (2 skip có sẵn) · portal 465 · web 282 · builder-core 139 · builder-renderer 46 · theme-engine 49 · api-sdk 29 · shared 10 |
| `dotnet test backend/tests/ComponentSchemaTests` | 60/60 |
| `pnpm check:docs` | OK |

### Docker test debt

S1 không chạm backend và không thêm test Testcontainers. Đã đọc `Docs/DOCKER-TEST-DEBT.md`: mục Pending rỗng. Không ghi thêm.

### Lệch so với plan

| # | Lệch | Lý do | Ai chốt |
|---|---|---|---|
| 1 | Test portal F5 "đổi variant FeatureGrid 01→02 ẩn ô icon" không làm được như chữ. `icon` là prop của item; R5/G5 chỉ lọc cấp đầu. Test dùng Hero01→Hero02 (`overlayOpacity`) cho "ẩn + dữ liệu còn", và kiểm FeatureGrid02 vẫn hiện IconPicker | Plan tự mâu thuẫn (§10 F5 với §7 R5, §12 G5); R5/G5 thắng | agent (controller) |
| 2 | `gen-registry.ts` đổi (thêm 3 field vào property panel) dù plan F5 không nhắc | Không có thì không làm được "+ Thêm {itemLabel}" và tắt ở max | agent |
| 3 | Plan F4 ghi "`<b>x</b>` ⇒ in đậm"; profile `inline` cho `<strong>`, không cho `<b>`. Test dùng `<strong>` | Profile trong manifest là contract | agent (controller) |
| 4 | Gallery02 cũng dùng `EmptyBlockHint` (plan chỉ nêu Gallery01) | Hai variant cùng phần render | agent |
| 5 | Thêm commit `39f3926` (test chập chờn) và `9945a81` (sửa review F8) ngoài commit plan ghi | Sửa gốc theo brief; sửa theo review | agent |
| 6 | F7 viết test sau code (RED chứng minh bằng cách stash code) | Lỗi quy trình của subagent; review xác nhận test kiểm hành vi thật, trừ ca path mồ côi chỉ có tác dụng bảo vệ | — (ghi ở `review.md` "Ma sát quy trình") |
| 7 | F9 không dựng trang bằng kéo-thả: người yêu cầu ghi thẳng 10 khối vào `page_draft` (bỏ qua validate/sanitize của BE; đã kiểm bằng validator tham chiếu FE). Phần "khối vừa thả thấy/chọn/xoá được" có test portal F6 | Người yêu cầu | người |

### Giả định tôi đã tự đặt

| # | Giả định | Nếu sai thì |
|---|---|---|
| B1 | Nhãn khối trong khung gợi ý là `manifest.label` (tên ở palette) | Đổi một chỗ ở `EmptyBlockHint` |
| B2 | ImageText rỗng = không heading, body (sau sanitize) và ảnh. CtaBand chỉ có ảnh mà không chữ/nút thì coi là rỗng | Sửa điều kiện ở `*-block.tsx` |
| B3 | Link item FeatureGrid và nút trỏ trang đã xoá vẫn render `'#'` (như Hero01); ServiceCard thì bỏ link | Thống nhất một cách |
| B4 | Avatar Testimonials lấy ký tự đầu của `name` ("Chị Hoa" ⇒ "C") | Thêm luật bỏ danh xưng |
| B5 | CtaBand không dùng điểm lấy nét dù manifest bật `allowFocalPoint`: kiểu ảnh sinh ra không có dữ liệu focal | Thêm focal vào kiểu ảnh của tree (đổi Registry) |
| B6 | "Khối {n}" là thứ tự pre-order trên cả cây, tính cả khối lồng, bắt đầu từ 1. Canvas không hiện số này; người dùng định vị qua "Chọn khối" | Hiện số trên canvas, hoặc đổi cách đếm |
| B7 | Bốn điểm hỏi người ở điểm dừng trước F9 không được trả lời riêng ⇒ giữ như hiện tại: ô icon/ảnh không dùng vẫn hiện ở Inspector (cần `usesProps` lồng), "Khối n" không hiện trên canvas, chữ cái đầu avatar | Theo dõi ở `00-INDEX` §4 dòng WEBSITE-009 |

### Chưa làm xong / theo dõi

Ghi ở `DesignIdeal/00-INDEX.md` §4 dòng WEBSITE-009, chi tiết trong `review.md` (Triage).

### Sau review toàn nhánh

| Commit | Nội dung |
|---|---|
| `be55ca4` | fix(WEBSITE-009): sửa theo review toàn nhánh — test schema bắt đúng path, lint chỉ cho `shared/icon.tsx` import `lucide-react` (#123), giữ heading khi 0 item (Steps/Faq/Stats/Testimonials), hiện field bị ẩn khi có lỗi 422, xoá lịch sử undo Lexical sau khi nạp giá trị từ ngoài (lỗi undo ghi nhầm item sau khi đổi thứ tự), Hero eyebrow trim, chữ cái avatar NFC |

Sau đó, người cho phép (2026-12-03) sửa comment "Stub ở src/…, render thật ở S1" trong 7 manifest C1 thành "Render ở src/…" (review W8). Chỉ đổi comment; `registry:lock` không đổi nội dung, `check-additive` OK.

`pnpm test` sau đợt sửa: 10/10 xanh (builder-components 876 + 2 skip có sẵn · portal 466 · renderer 46).
