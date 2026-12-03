# WEBSITE-009 — changelog (Bước C1: thư viện component đợt 2, phần 1)

> Trạng thái: **S0 (Registry) xong, người duyệt cổng Registry 2026-12-03** (giữ nguyên như đề xuất, gồm 4 câu hỏi bên dưới). S1 (FE) chưa mở.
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
