# CATALOG-001 — `Service` + Binding Resolver (Bước 9)

> **Đã chốt 2026-11-26 — chưa code** (người duyệt cả G1–G6 ở §12)
>
> **Lane C.** Module mới `Catalog` (chưa có dòng code nào), contract mới `catalog.v1.json`, chạm
> Component Registry (binding prop, manifest mới) và renderer.
> Cổng: duyệt Registry → Gate 1 → Gate 2. Tuần tự S0 (Registry) → S1 (BE) → S2 (FE).
>
> **Người thực thi dùng skill:** `superpowers:subagent-driven-development` hoặc
> `superpowers:executing-plans`. Mỗi bước có checkbox `- [ ]`.

**Mục tiêu:** Chủ shop quản lý danh mục dịch vụ (nhóm + dịch vụ, giá tuỳ chọn, ảnh, trang chi tiết tuỳ
chọn) ở Portal; component dịch vụ trên website shop **bind** vào dữ liệu đó, sửa dịch vụ thì site công
khai đổi theo **không cần publish**.
**Spec:** `DesignIdeal/06-service-design.md` (📐 chưa code) · `DesignIdeal/step.md` §9
· **Quyết định liên quan:** #34, #38, #40, #54, #65, #73, #86, #92, #98, #108, #109, #117

## 1. Yêu cầu (đang chốt với người)

Nhắc lại: chủ shop (`Owner`, Portal) tạo `ShopServiceGroup` (nhóm phẳng, tuỳ chọn) và `Service`. Trong
editor, chủ shop thả component dịch vụ (`ServiceGrid`…) và chọn nguồn (`Service`/`ServiceGroup`, lọc
theo nhóm, sắp xếp, số lượng). Khách xem site công khai thấy dữ liệu **sống**. `Service` ≠ `Listing`
(#38, không auto-map) và site không bao giờ có `Review`.

- Người dùng / vai trò: `Owner` (Portal, quản lý + chọn nguồn trong editor) · khách vãng lai (xem site công khai).
- Điểm chạm: màn quản lý dịch vụ ở Portal · Inspector `binding` trong editor · `ServiceGrid` +
  `ServiceHighlight` trên preview và site công khai · endpoint công khai dữ liệu bind (theo Host, #108).
- Xong nghĩa là (step.md §9): thêm/sửa `Service` ở Portal ⇒ site công khai đổi theo không cần publish;
  xoá `Service` đang được bind ⇒ Portal cảnh báo trước khi xoá.
- **Không làm trong task này** (người chốt 2026-11-26):
  - `ServiceList`, `PriceTable`, `ServiceGroupTabs` → Bước C.
  - Nguồn menu `serviceGroup:{id}` (#34) → hoãn: nhóm chưa có trang đích; xét cùng `ServiceGroupTabs`.
  - `Product` (Bước 10), mọi thứ dính `Listing`/`Review`.

**Đã chốt pha 1 (người, 2026-11-26):**
- Component: làm thật `ServiceGrid` (manifest có sẵn) + `ServiceHighlight` (mới, bind `serviceId`).
- Binding Resolver: **BE trả toàn bộ dữ liệu dịch vụ đang hiện của shop qua một endpoint công khai theo
  Host, TTL ngắn; resolver ở FE (chữ ký nhận `{ shopId, locale }`, #98) lọc `groupId`/`sort`/`take` cho
  từng khối.** SSR `apps/web` và preview Portal dùng chung resolver.

## 2. Hiện trạng (khảo sát 2026-11-26)

| Khả năng | Trạng thái | Ở đâu | Ghi chú |
|---|---|---|---|
| Module `Catalog` | 🟡 khai, chưa code | [dependency-map.json:20](../../architecture/dependency-map.json) | `dependsOn: [Shop, Media]`; `_notes.Catalog` đã báo trước phải thêm `Website` khi có `DetailPageId` |
| Entity `ShopServiceGroup`/`Service` | ❌ | — | `backend/src/Vsite.Domain/` chỉ có Identity, Media, Shop, Website |
| Manifest `ServiceGrid` | ✅ | [service-grid.manifest.ts:38-48](../../../packages/builder-components/registry/service-grid.manifest.ts) | prop `source` kind `binding`, `sources: [Service, ServiceGroup]`, `allowFilters: [groupId, sort, take]`, `imagePresets` `800x600,cover`; `ServiceGrid01` `requiresProps: ['source']` (:22) |
| Manifest `ServiceHighlight` | ❌ | — | |
| Kiểu/schema sinh ra cho binding | 🟡 thiếu `source` | [gen-registry.ts:148](../../../packages/builder-components/scripts/gen-registry.ts) (+ :233, :318) | TS/Zod/JSON Schema chỉ có `{ filters? }` — Zod strip `source` |
| `tree-rules.json` cho binding | 🟡 | [gen-registry.ts:475](../../../packages/builder-components/scripts/gen-registry.ts) | chỉ `{kind, sources}`, không `allowFilters` ⇒ BE không validate filter |
| BE validate binding khi lưu draft | 🟡 | [PageTreeValidator.cs:470-481](../../../backend/src/Vsite.Application/Website/Validation/PageTreeValidator.cs) | chỉ kiểm `source` trong whitelist; filter không kiểm |
| Inspector chọn nguồn | ❌ stub | [Inspector.tsx:371-378](../../../packages/builder-components/src/inspector/Inspector.tsx) | chỉ in "Nguồn cho phép" ⇒ mọi ServiceGrid chặn publish (WEBSITE-007 F6 #3) |
| Component `ServiceGrid01` | ❌ stub | [ServiceGrid01.tsx:9-13](../../../packages/builder-components/src/service-grid/ServiceGrid01.tsx) | chỉ skeleton |
| Điểm bơm dữ liệu vào renderer | ❌ | [renderTree.tsx:56-67](../../../packages/builder-renderer/src/renderTree.tsx) · [context.tsx:19-29](../../../packages/builder-components/src/context.tsx) | không có; tiền lệ là `mediaMap` trong `RenderContextValue` |
| Đọc công khai theo Host | ✅ | [SiteEndpoints.cs:19-38](../../../backend/src/Vsite.Api/Website/SiteEndpoints.cs) · [GetPublishedSiteHandler.cs:23-118](../../../backend/src/Vsite.Application/Website/Queries/GetPublishedSite/GetPublishedSiteHandler.cs) | #108; handler bị cấm chạm draft/page/theme (`PublishedSiteBoundaryTests`), ETag theo publication ⇒ dữ liệu sống **không** gộp vào đây (#109) |
| SSR `apps/web` gọi BE | ✅ | [site-client.ts:116-193](../../../apps/web/src/server/site-client.ts) · [load-site-core.ts:43-74](../../../apps/web/src/server/load-site-core.ts) · [site-view.tsx:35](../../../apps/web/src/components/site-view.tsx) | thêm một `fetch` cạnh `fetchSite`, truyền qua `RenderContextProvider` |
| Preview/canvas Portal | 🟡 | [site-preview.tsx:252-277](../../../apps/portal/src/components/website/site-preview.tsx) · [editor-canvas.tsx:60-121](../../../apps/portal/src/components/website/editor-canvas.tsx) | chỉ bơm `mediaMap`; cần dữ liệu dịch vụ qua endpoint có token Owner |
| Ảnh dữ liệu nghiệp vụ | ✅ mẫu | [UploadShopLogoHandler.cs:24-79](../../../backend/src/Vsite.Application/Media/Commands/UploadShopLogo/UploadShopLogoHandler.cs) | `derivativePresetCatalog.For("Shop")` → Library + phái sinh → port của module sở hữu |
| Dọn ảnh mồ côi phải biết ảnh dịch vụ | ❌ bắt buộc | [IMediaUsageSource.cs:9-12](../../../backend/src/Vsite.Application/Media/Interfaces/IMediaUsageSource.cs) · `backend/docs/modules/media.md` §5 | thiếu ⇒ job 04:00 (#117) xoá ảnh dịch vụ. Mẫu: `SeoImageUsageSource.cs` |
| Sanitize HTML `basic` | ✅ | [IRichTextSanitizer.cs:14-18](../../../backend/src/Vsite.Application/Website/Interfaces/IRichTextSanitizer.cs) | namespace Website ⇒ Catalog cần `dependsOn` Website |
| Xoá `Page` cảnh báo khi được tham chiếu | ❌ | [DeletePageHandler.cs:13-29](../../../backend/src/Vsite.Application/Website/Commands/DeletePage/DeletePageHandler.cs) | xoá mềm thẳng; tiền lệ "cảnh báo không chặn" là `getAssetReferences` của Media |
| Contract | ❌ | `contracts/openapi/` có identity, shop, media, website, platform | cần `catalog.v1.json` mới + dòng `contract.lock` |

### Phát hiện khi khảo sát
1. **Mọi `ServiceGrid` hiện chặn publish** (Inspector stub) — task này đóng luôn feedback F6 #3 của WEBSITE-007.
2. **Kiểu binding sinh ra không có `source`** — Zod của `builder-components` strip key này; FE đang sống nhờ việc BE/Engine kiểm `source` trên JSON thô. Sửa codegen = chạm Registry artifact (`check-additive`).
3. **BE không validate filter của binding** (`groupId`/`sort`/`take`) — `TreePropRule` không có field filter.
4. Xoá `Page` hiện không có cơ chế cảnh báo tham chiếu nào — task này thêm lần đầu.
5. `NavigationItems.ValidateOne` coi mọi key không phải `custom` là trang ⇒ `serviceGroup:` sẽ ra `NAV_PAGE_NOT_FOUND` — đúng ý vì đã hoãn, ghi để task sau biết.

## 3. Flow

```text
Flow 1: Chủ shop quản lý dịch vụ (Portal)
1. Mở mục "Dịch vụ" trong shop                   ❌ route + màn mới
2. Tạo/sửa/xoá nhóm, sắp xếp                     ❌ CRUD ShopServiceGroup (catalog.v1)
3. Tạo/sửa dịch vụ (tên, giá từ–đến, ghi chú giá,
   thời lượng, mô tả rich text, trạng thái)      ❌ CRUD Service; sanitize 'basic' ✅ IRichTextSanitizer
4. Chọn/upload ảnh                               ❌ Library + phái sinh For("Service") (mẫu UploadShopLogoHandler)
5. Gắn trang chi tiết                            ❌ chỉ Page Composable cùng shop (FK ghép #92)

Flow 2: Đặt khối dịch vụ trong editor
1. Thả ServiceGrid / ServiceHighlight            🟡 Grid có manifest, Highlight chưa
2. Inspector chọn nguồn + nhóm/sort/take
   (Highlight: chọn một dịch vụ)                 ❌ binding-builder stub
3. Canvas + preview hiện dữ liệu thật            ❌ endpoint Owner + bơm vào RenderContext
4. Lưu draft → BE validate binding               🟡 kiểm source; filter/serviceId chưa

Flow 3: Khách xem site công khai
1. SSR lấy snapshot (GET /api/site)              ✅
2. SSR lấy dữ liệu dịch vụ theo Host, TTL ngắn   ❌ endpoint công khai mới (#108, #109)
3. Resolver FE lọc theo khối → render            ❌
4. Sửa giá ở Portal → reload site thấy giá mới   ❌ (tiêu chí xong)

Flow 4: Xoá Service đang được bind
1. Bấm xoá → BE quét draft + bản publish current
   tìm binding.serviceId                         ❌
2. Có chỗ dùng → cảnh báo, vẫn cho xoá (xoá mềm) ❌
3. Site: khối Highlight trỏ dịch vụ đã xoá tự ẩn ❌

Flow 5: Xoá Page đang là DetailPageId của Service
1. Xoá trang → cảnh báo "N dịch vụ trỏ tới trang này"  ❌
2. DetailPageId về NULL, ServiceGrid hết link    ❌
```

**Nhánh đã chốt (người, 2026-11-26):**
- **Trạng thái:** site công khai chỉ `Active`; canvas/preview của Owner hiện thêm `Draft` (nhãn "Nháp");
  `Hidden` không hiện ở đâu ngoài danh sách quản lý.
- **Khối không có dữ liệu** (shop chưa có dịch vụ, nhóm rỗng, Highlight trỏ dịch vụ đã xoá/ẩn): site
  công khai **không render khối**; editor/preview hiện khung gợi ý. **Không chặn publish.**
- **Xoá `Service`:** quét draft mọi trang **và** bản publish current, cảnh báo nhưng không chặn; **xoá
  mềm**. Ảnh của dịch vụ đã xoá mềm **không** tính là "đang dùng" (job #117 dọn được).

## 4. Đã chốt trong session lập plan

| # | Chốt | Ai chốt |
|---|---|---|
| #119 | Binding Resolver: endpoint công khai theo Host trả toàn bộ dữ liệu bind sống, Redis 60s + xoá khi ghi; resolver thuần ở FE, `{ shopId, locale }`; endpoint Owner cho canvas/preview gồm thêm `Draft` | người |
| #120 | `Catalog.dependsOn += Website`; Website công bố port, Catalog hiện thực | người |
| #121 | Hiển thị theo `Status` (site `Active`, editor + `Draft`); khối rỗng ẩn trên site, không chặn publish; xoá mềm + cảnh báo quét draft + publish current | người |
| — | Phạm vi component: `ServiceGrid` + `ServiceHighlight`; `ServiceList`/`PriceTable`/`ServiceGroupTabs` → Bước C | người |
| — | Nguồn menu `serviceGroup:{id}` hoãn | người |
| — | Ảnh nhóm/dịch vụ chọn từ Media Library (gửi `imageAssetId` bản Library), BE đảm bảo phái sinh `For("Service")`/`For("ServiceGroup")` — không có endpoint upload riêng | người |
| — | **Giá trị binding trong tree dạng phẳng**: `{ source, groupId?, sort?, take? }` / `{ source, serviceId }`; key hợp lệ = `source` ∪ `allowFilters` của manifest, key lạ bị từ chối | người |
| — | 8 câu hỏi mở `data-needs.md` (sort `SortOrder`/`PriceAsc`/`Newest`; take 1–12 mặc định 6; nhóm ẩn không ẩn dịch vụ; ≤ 100 dịch vụ, ≤ 20 nhóm; không `ViewCount`; last-write-wins; slug tự sinh; định dạng giá) | người |

**Chốt thêm sau review plan (2026-11-26)** — Ai chốt = agent-uỷ-quyền (người bảo "hợp lý thì cập nhật"),
người rà lại ở Gate 2:

| # | Chốt | Ai chốt |
|---|---|---|
| — | **`take`**: vắng mặt trong tree = **tất cả** (tối đa 100). Khối **mới thả** được Inspector đặt sẵn `take: 6` (giá trị lưu trong tree, không phải ngầm định của resolver) | agent-uỷ-quyền |
| — | **`groupId`**: `null` ≡ vắng mặt ≡ **tất cả dịch vụ**. Không có lọc "chỉ dịch vụ không thuộc nhóm" | agent-uỷ-quyền |
| — | **Bảng nguồn × filter** (dưới đây). BE (T7) chỉ kiểm key ∈ `source` ∪ `allowFilters` + kiểu/khoảng; filter **không áp dụng** cho nguồn đang chọn thì resolver **bỏ qua**, Inspector **ẩn**. Không đổi manifest | agent-uỷ-quyền |
| — | **`PriceAsc`**: khoá sắp = `priceFrom ?? priceTo`; không có giá ⇒ xếp **cuối**; hoà ⇒ theo `SortOrder`, rồi `id`. `Newest`: `createdAt` giảm dần, hoà ⇒ `id` | agent-uỷ-quyền |
| — | **Xoá nhóm** cũng cảnh báo khối có `binding.groupId` trỏ tới nhóm (cùng finder T8), không chặn | agent-uỷ-quyền |
| — | **Cache bind**: xoá key **sau khi commit**; thêm đường xoá khi xoá mềm trang làm `DetailPageId` về NULL; trạng thái shop (R9) kiểm **trước** khi đọc cache, không nằm trong giá trị cache | agent-uỷ-quyền |
| — | **Payload SSR**: loader `apps/web` gọi resolver **ở server** cho các khối của trang hiện tại, chỉ đưa **item được dùng** vào loader data/context ⇒ trang không có khối dịch vụ không mang catalog. `Description` trần **5 000 ký tự** (HTML sau sanitize) | agent-uỷ-quyền |
| — | Endpoint công khai có **ETag/304**; `apps/web` giữ LRU theo host như `GET /api/site` | agent-uỷ-quyền |
| — | FK `image_id` (nhóm + dịch vụ), `group_id`, `detail_page_id` là `ON DELETE SET NULL (cột)` bằng **SQL sửa tay** trong migration (EF khai `Restrict` cùng tên FK — mẫu `AddWebsiteModule.cs:141-159`) | agent-uỷ-quyền |

**Chốt trong S1 (người, 2026-11-27):**

| # | Chốt | Ai chốt |
|---|---|---|
| — | `ShopServiceGroup` **không kế thừa base entity** (mọi base có `Guid Id`): tự có `int Id` identity + `ShopId`, cài `IShopScoped` trực tiếp (Global Query Filter tenant vẫn tự áp), `CreatedAt`/`UpdatedAt` tự gán trong entity, không audit-by-user, **xoá cứng** (FK `SET NULL (group_id)` gỡ dịch vụ khỏi nhóm). Lệch `backend/CLAUDE.md` §"Entity nào kế thừa base class nào" — ghi changelog | người |

**Bảng nguồn × filter** (resolver + Inspector đọc chung một hằng ở `packages/builder-components/src/binding/`):

| Nguồn | `groupId` | `sort` | `take` | `serviceId` |
|---|---|---|---|---|
| `Service` (ServiceGrid) | ✅ | `SortOrder` · `PriceAsc` · `Newest` | ✅ | — |
| `ServiceGroup` (ServiceGrid) | bỏ qua | chỉ `SortOrder` (giá trị khác ⇒ coi như `SortOrder`) | ✅ | — |
| `Service` (ServiceHighlight) | — | — | — | ✅ bắt buộc để hiện; thiếu ⇒ khối rỗng (#121) |

## 5. Trình tự session

**S0 (Registry) → S1 (BE) → Gate 1 → S2 (FE) → Gate 2.** S0 trước vì BE đọc `tree-rules.json` sinh ra
từ manifest để validate filter (T7), và `derivative-presets.json` để sinh phái sinh ảnh dịch vụ (T3, T4).
S0 đổi Registry ⇒ người duyệt `registry.lock.json` trước khi mở S1. Một nhánh `feature/CATALOG-001`.

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| Tenant #21: entity có `ShopId`, Global Query Filter, ownership trong câu query, không nhận `ShopId` từ body | `backend/tests/IntegrationTests/Catalog/CatalogTenantIsolationTests.cs` | T2–T6, T8 |
| Ranh giới module #1/#120: Catalog → Website được, Website → Catalog cấm | `backend/tests/ArchitectureTests/ModuleBoundaryTests.cs` (đọc `dependency-map.json`) | T1, T8 |
| Đọc công khai không `IgnoreQueryFilters()` (#108) | `backend/tests/ArchitectureTests/IgnoreQueryFiltersAllowlistTests.cs` (không thêm mục allowlist) | T6 |
| `GET /api/site` không chạm dữ liệu Catalog (#109) | `backend/tests/ArchitectureTests/PublishedSiteBoundaryTests.cs` (thêm `Services`/`ServiceGroups` vào danh sách cấm) | T6 |
| Ảnh dịch vụ không bị job #117 xoá | `backend/tests/IntegrationTests/Catalog/ServiceMediaUsageTests.cs` | T5 |
| Enum string #19 (`ServiceStatus`, `sort`) — TS không dùng `enum` | OpenAPI schema string (Gate 1) · codegen sinh union type | T2, R1 |
| Không có `Review` ở Site (#65) | `gen-registry` hard-fail có sẵn | R2 |
| `builder-renderer` không import `builder-core`, isomorphic (#23) | lint có sẵn + test SSR↔CSR | F2, F4 |
| File generated không sửa tay | hook `guard-write.mjs` | R1, F1 |

## 7. Review focus — lỗi dễ lọt khi spec im lặng

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | Host shop A gọi bind công khai kèm `?shopId=B` / `X-Forwarded-Host` / token shop B | Luôn ra dữ liệu shop theo Host | T6 `CatalogPublicBindingTenantTests` |
| R2 | Owner shop A gán `imageAssetId`/`groupId`/`detailPageId` của shop B | 422 (không lộ tồn tại); DB chặn thêm bằng FK ghép | T3, T4 |
| R3 | `detailPageId` trỏ trang `System` hoặc trang đã xoá mềm | 422; xoá trang sau đó ⇒ `DetailPageId` NULL, `ShopId` giữ nguyên | T4, T8 |
| R4 | Sửa giá rồi tải lại site trong < 60s | Thấy giá mới (key Redis đã xoá khi ghi) | T6 |
| R5 | Dịch vụ `Draft`/`Hidden`, nhóm ẩn | Công khai: chỉ `Active`; nhóm ẩn không ra ở `groups` nhưng dịch vụ của nó vẫn ra; Owner: + `Draft` | T6 |
| R6 | Binding lạ: `take: 99`, `sort: "x"`, key `foo`, `serviceId` không phải uuid | Lưu draft 422 với path đúng node | T7 |
| R7 | Xoá dịch vụ mà draft đã gỡ khối nhưng bản publish current còn | Vẫn cảnh báo (`where = published`) | T8 |
| R8 | Owner xoá mềm ảnh trong Media Library trong khi dịch vụ/nhóm vẫn dùng ảnh đó (job #117 chỉ xét `Library` **đã xoá mềm**; `Library` còn sống không bao giờ là ứng viên — `MediaOrphanCleanupJob.cs:19`) | Dịch vụ/nhóm còn sống ⇒ `IMediaUsageSource` giữ ảnh, không đánh dấu. Dịch vụ đã xoá mềm (còn giữ `image_id`) ⇒ ảnh bị đánh dấu rồi xoá cứng sau grace | T5 |
| R9 | Shop `Suspended`/`Closed` gọi bind công khai | Cùng hành vi `GET /api/site`; kiểm trạng thái **trước** cache — key còn sống vẫn không lộ dữ liệu | T6 |
| R10 | Job xoá cứng ảnh đang nằm trong `image_id` của dịch vụ đã xoá mềm | `image_id` về NULL (SET NULL cột), không lỗi FK, ảnh được dọn ngay đêm đó — **không** Warning lặp mỗi đêm | T2, T5 |
| R11 | `PriceAsc` khi có dịch vụ không giá / chỉ `priceTo` / cùng giá | Theo §4: không giá xếp cuối, hoà theo `SortOrder` rồi `id` | F2 |
| R12 | Xoá nhóm đang được lưới lọc `groupId` | Cảnh báo như xoá dịch vụ, không chặn. Sau xoá, `groupId` trỏ nhóm không tồn tại ⇒ khối rỗng ⇒ ẩn trên site (#121), **không** tự đổi thành "tất cả" | T8, F1 |
| R13 | Sửa dịch vụ, một request đọc công khai chen giữa lúc ghi | Key xoá **sau commit** ⇒ request kế tiếp thấy bản mới; không có cửa sổ nạp lại bản cũ 60s | T6 |
| R14 | Trang không có khối dịch vụ | HTML không mang dữ liệu dịch vụ nào; trang có khối chỉ mang item khối đó dùng | F5 |

## 8. Sơ đồ file

```text
packages/builder-components/
  scripts/gen-registry.ts (+ .test.ts)          sửa — R1 binding phẳng, allowFilters vào tree-rules/panel
  registry/service-highlight.manifest.ts        mới — R2
  registry.lock.json                            cập nhật qua gen:registry
  src/binding/resolve-binding.ts (+ .test.ts)   mới — F2
  src/service-price.ts (+ .test.ts)             mới — F2
  src/context.tsx                               sửa — bindingData
  src/inspector/Inspector.tsx                   sửa — F3
  src/service-grid/ServiceGrid01.tsx            sửa — F4
  src/service-highlight/ServiceHighlight01.tsx  mới — F4
packages/builder-core/src/operations/props.ts   sửa — T7 (kiểm filter phía FE)
backend/
  src/Vsite.Domain/Catalog/…                    ShopServiceGroup, Service, ServiceStatus
  src/Vsite.Application/Catalog/…               Commands, Queries, Interfaces
  src/Vsite.Application/Website/Interfaces/     IServiceBindingUsageFinder, IPageReferenceSource
  src/Vsite.Application/Website/Validation/PageTreeValidator.cs   sửa — T7
  src/Vsite.Infrastructure/Persistence/Configurations/Catalog/…
  src/Vsite.Infrastructure/Catalog/…            ServiceImageUsageSource, ServiceImageReferenceSource,
                                                ServiceDetailPageReferenceSource, ServiceBindingCache
  src/Vsite.Infrastructure/Website/ServiceBindingUsageFinder.cs
  src/Vsite.Infrastructure/Persistence/Migrations/*_AddCatalogServices.cs
  src/Vsite.Api/Catalog/…                       CatalogEndpoints (Owner), PublicCatalogEndpoints
  docs/modules/catalog.md                       mới
  tests/IntegrationTests/Catalog/…
Docs/architecture/dependency-map.json           Catalog += Website
apps/portal/src/routes/_authenticated.shops.$shopId.services.tsx  mới (+ components/services/…)
apps/portal/src/components/website/{editor-canvas,site-preview,page-list}.tsx  sửa
apps/web/src/server/{site-client,load-site-core}.ts, src/components/site-view.tsx  sửa
contracts/openapi/catalog.v1.json mới (qua promote) · website.v1 + media.v1 additive
```

## 9a. Session S0: Registry

### R1: Codegen — binding phẳng
Prop `binding` sinh ra kiểu `{ source: <union từ sources>; …filter từ allowFilters }`. Kiểu filter lấy từ
một bảng cố định trong codegen: `groupId` int|null · `serviceId` uuid string · `sort`
`'SortOrder'|'PriceAsc'|'Newest'` · `take` int 1–12. Zod/JSON Schema tương ứng, `additionalProperties:
false`. `tree-rules.json` và `property-panel.ts` mang thêm `allowFilters`. Filter ngoài bảng ⇒ codegen FAIL.
- [x] Test trước: `packages/builder-components/scripts/gen-registry.test.ts` — `source` bắt buộc; key ngoài `allowFilters` bị Zod từ chối; filter lạ ⇒ FAIL; `tree-rules` có `allowFilters`
- [x] FAIL → sửa `gen-registry.ts` → PASS (`pnpm --filter @vsite/builder-components test`)
- [x] `pnpm gen:registry` (kèm `check-additive`) xanh; BE còn đọc được artifact mới (`dotnet test backend/tests/ComponentSchemaTests`)
- [x] Commit `feat(registry): binding phẳng có source + allowFilters (CATALOG-001)`

### R2: Manifest `ServiceHighlight`
`sources: ['Service']`, `allowFilters: ['serviceId']`, `imagePresets: { Service: ['800x600,cover'] }`,
variant `ServiceHighlight01` `requiresProps: ['source']`. Manifest `ServiceGrid` giữ nguyên.
- [x] Test: `generated/*` có `ServiceHighlight`; tập preset của `derivative-presets.json` không đổi
- [x] `pnpm gen:registry` → **dừng chờ người duyệt `registry.lock.json`** trước S1 _(tạm duyệt 2026-11-27, **duyệt chính thức 2026-12-01** cùng Gate 1)_
- [x] Commit `feat(registry): manifest ServiceHighlight (CATALOG-001)`

## 9. Session S1: Backend

### T1: Dựng module `Catalog`
- [x] `Docs/architecture/dependency-map.json`: `Catalog.dependsOn = ["Shop","Media","Website"]`, sửa `_notes.Catalog` (#120)
- [x] `backend/docs/modules/catalog.md` mở bằng bảng Listing / Service / Product (yêu cầu `backend/CLAUDE.md`), ghi #119–#121
- [x] `AddOpenApi("catalog")` + `api.MapCatalogEndpoints()` ở `backend/src/Vsite.Api/Program.cs` (cạnh `:45-63` và `:226-231`)
- [x] `dotnet test backend/tests/ArchitectureTests` xanh · commit `chore(catalog): dựng module Catalog (#120)`

### T2: Entity + EF + migration
`ShopServiceGroup` (int identity, `UNIQUE (Id, ShopId)`, `UNIQUE (ShopId, Slug)`); `Service` (uuid,
`ServiceStatus` lưu string, `deleted_at`, slug duy nhất trong shop chỉ trên bản chưa xoá; `Description`
≤ 5 000 ký tự). FK ghép #92, **cả bốn** là `ON DELETE SET NULL (cột)` — **không** SET NULL trơn (sẽ null
cả `shop_id`):
`(GroupId, ShopId)` → nhóm · `(DetailPageId, ShopId)` → `page` · `(ImageId, ShopId)` → `media_asset` cho
**cả** `service.image_id` **và** `shop_service_group.image_id`.
**EF/Npgsql không sinh được `SET NULL (cột)`:** khai `DeleteBehavior.Restrict` trong configuration (cùng tên
FK, để migration sau không thấy drift) rồi **sửa tay migration bằng `migrationBuilder.Sql(...)`** đúng như
`og_image_id` ở `backend/src/Vsite.Infrastructure/Persistence/Migrations/20261015151020_AddWebsiteModule.cs:141-159`
(kèm comment "ĐỪNG sinh lại"). Chép mẫu EF của `PageConfiguration.cs:60-66` mà quên SQL ⇒ ra `Restrict` ⇒
job #117 lỗi FK mỗi đêm (R10). Global Query Filter tenant + xoá mềm.
- [x] Test trước: `backend/tests/IntegrationTests/Catalog/CatalogDbConstraintTests.cs` — FK ghép chặn chéo shop; xoá cứng page ⇒ `detail_page_id` NULL, `shop_id` còn; **xoá cứng `media_asset` ⇒ `image_id` của dịch vụ và của nhóm về NULL, `shop_id` còn** (R10); xoá cứng nhóm ⇒ `group_id` NULL; slug trùng 23505 · `CatalogTenantIsolationTests.cs` — shop A không thấy dữ liệu shop B
- [x] `dotnet ef migrations add AddCatalogServices …`; không còn pending model changes
- [x] Commit `feat(catalog): entity ShopServiceGroup + Service (#92, #121)`

### T3: CRUD nhóm — `/api/shops/{shopId}/service-groups` (Owner)
List / create / update / delete / reorder. Xoá nhóm ⇒ dịch vụ về `GroupId` NULL. Trả `serviceCount`.
Trần 20. Ảnh: `imageAssetId` phải là bản `Library` của shop; đảm bảo phái sinh `For("ServiceGroup")`
(mẫu `UploadShopLogoHandler.cs:24-79`). Mọi ghi ⇒ xoá key bind cache **sau khi `SaveChangesAsync` thành
công** (R13; interface đặt ở T3, cài ở T6). Xoá nhóm có cảnh báo — `GET …/service-groups/{id}/usages` (T8, R12).
- [x] Test trước: `ServiceGroupHandlerTests.cs`, `ServiceGroupEndpointTests.cs` — 401/403 không phải Owner; 422 slug trùng / vượt 20 / ảnh shop khác (R2); xoá nhóm giữ dịch vụ; ghi lỗi (rollback) ⇒ key **không** bị xoá, ghi thành công ⇒ key bị xoá sau commit
- [x] Commit `feat(catalog): CRUD nhóm dịch vụ`

### T4: CRUD dịch vụ — `/api/shops/{shopId}/services` (Owner)
Như T3, thêm: `Description` qua `IRichTextSanitizer` profile `basic`, ≤ 5 000 ký tự **sau** sanitize
(422 `SERVICE_DESCRIPTION_TOO_LONG`); `0 ≤ priceFrom ≤ priceTo`;
`detailPageId` phải là `Composable`, chưa xoá, cùng shop (R3); trần 100; slug tự sinh bỏ dấu (dùng lại
`SlugRules` của Website nếu là public contract, không thì viết trong Catalog, ghi lý do ở changelog);
xoá = xoá mềm (#121). Lỗi 422 trong `params.errors[]`.
- [x] Test trước: `ServiceHandlerTests.cs`, `ServiceEndpointTests.cs` — R2, R3, giá ngược, HTML độc bị gỡ, vượt 100, xoá mềm rồi tạo lại cùng slug được
- [x] Commit `feat(catalog): CRUD dịch vụ (#121)`

### T5: Media — ảnh đang dùng + tham chiếu
`ServiceImageUsageSource : IMediaUsageSource` (ảnh nhóm + dịch vụ **chưa xoá mềm**; ném chứ không trả
tập thiếu); `ServiceImageReferenceSource : IMediaReferenceSource`; thêm `MediaReferenceKind` `Service` /
`ServiceGroup` (media.v1 additive). Đăng ký ở `backend/src/Vsite.Infrastructure/DependencyInjection.cs:154-163`.
Lưu ý: job #117 **không** xét `Library` còn sống (`MediaOrphanCleanupJob.cs:19`) — chỉ xoá mềm dịch vụ thì
ảnh Library của nó **không** bị đánh dấu; nguồn usage chỉ có tác dụng khi Owner xoá mềm ảnh khỏi Library (R8).
- [x] Test trước: `ServiceMediaUsageTests.cs` (kịch bản R8, chạy `MediaOrphanCleanupJob` thật):
  - [x] ảnh Library gán cho dịch vụ **sống** → Owner xoá mềm ảnh khỏi Library → job chạy ⇒ **không** đánh dấu (nguồn usage giữ); tương tự với nhóm
  - [x] như trên nhưng dịch vụ **đã xoá mềm** ⇒ đánh dấu; chạy lại sau grace ⇒ record + file bị xoá, `service.image_id` về NULL, **không** log Warning FK (R10)
  - [x] ảnh Library **sống** của dịch vụ đã xoá mềm ⇒ không bị đánh dấu (Library sống không là ứng viên)
  - [x] `getAssetReferences` liệt kê dịch vụ/nhóm đang dùng ảnh
- [x] Commit `feat(catalog): đăng ký ảnh dịch vụ với Media (#117)`

### T6: Dữ liệu bind — công khai + Owner (#119)
- Công khai `GET /api/site/services`: AllowAnonymous, tenant theo Host, guard audience `Shop` như
  `SiteEndpoints.cs:19-38`; trạng thái shop đọc **sống trước** khi đụng cache, như
  `GetPublishedSiteHandler.cs:38-41` — giá trị cache chỉ chứa dữ liệu catalog, không chứa trạng thái shop (R9).
  Shape theo `data-needs.md`. Redis `site:services:{shopId:N}` TTL 60s (mẫu `SitePointerCache.cs`) lưu
  `{ etag, payload }`; ETag = hash payload, `If-None-Match` ⇒ 304. Xoá key **sau commit** ở T3/T4 và ở
  đường xoá mềm trang làm `DetailPageId` về NULL (T8) (R4, R13). Redis lỗi ⇒ đọc thẳng DB, không 500.
- Owner `GET /api/shops/{shopId}/services/binding-data`: cùng shape, thêm `Draft` + `status`, không cache.
- [x] Thêm `Services`/`ServiceGroups` vào danh sách cấm của `PublishedSiteBoundaryTests.cs`
- [x] Test trước: `CatalogPublicBindingTests.cs` (R4, R5, R9 kể cả khi key còn trong Redis, R13, ETag/304, Redis lỗi) · `CatalogPublicBindingTenantTests.cs` (R1)
- [x] Commit `feat(catalog): endpoint dữ liệu bind công khai + Owner (#119)`

### T7: Validate binding khi lưu draft (Website)
`TreePropRule` thêm `AllowFilters` đọc từ `tree-rules.json`; `CheckBinding` (`PageTreeValidator.cs:470-481`)
kiểm key ∈ `source` ∪ `allowFilters`, kiểu và khoảng giá trị (R6). **Không** kiểm `serviceId`/`groupId`
có tồn tại (G3), **không** kiểm filter có áp dụng cho nguồn đang chọn không (bảng nguồn × filter ở §4 —
resolver bỏ qua, Inspector ẩn). Đồng bộ kiểm FE ở `packages/builder-core/src/operations/props.ts:86-92`.
- [x] Test trước: `PageTreeValidatorTests.cs` thêm ca R6 · test builder-core tương ứng
- [x] Commit `feat(website): validate filter của binding (CATALOG-001)`
- _Thực thi (2026-11-27, agent):_ R6 đã được JSON Schema sinh từ S0 chặn (`additionalProperties:false` + kiểu/khoảng ⇒ `PROP_INVALID` đúng path node) ở cả BE (`props-schemas.json`) lẫn FE (Zod `.strict()`). **Không** thêm kiểm trùng vào `CheckBinding`/`props.ts` (sẽ ra lỗi kép như câu hỏi S0); T7 chỉ thêm `TreePropRule.AllowFilters` + test R6 hai phía. Người rà ở Gate 2.

### T8: Cảnh báo xoá — port Website, Catalog hiện thực (#120)
- `IServiceBindingUsageFinder` (Website): tìm node có `binding.serviceId == X` **hoặc** `binding.groupId == N`
  trong draft trang chưa xoá + snapshot publication current ⇒ `{ pageId, pageTitle, where }` (R7, R12).
  **Truy vấn jsonb ngay trong SQL** (vd. `jsonb_path_exists` trên cột tree/snapshot, lọc `shop_id`), không
  nạp mọi draft lên bộ nhớ. Dùng ở `GET /api/shops/{shopId}/services/{id}/usages` và
  `GET /api/shops/{shopId}/service-groups/{id}/usages`.
- `IPageReferenceSource` (Website), Catalog cài `ServiceDetailPageReferenceSource`;
  `GET /api/shops/{shopId}/website/pages/{pageId}/references` (website.v1 additive). Xoá mềm trang ⇒
  set `DetailPageId = NULL` qua port (G4; FK chỉ bắt xoá cứng) ⇒ **xoá key bind cache sau commit** (R13).
- [x] Test trước: `ServiceUsageEndpointTests.cs` (R7, R12 + tenant), `PageReferencesEndpointTests.cs`, xoá trang ⇒ `DetailPageId` NULL **và** endpoint công khai không còn `detailPage` ngay lần đọc kế tiếp
- [x] Commit `feat(website,catalog): cảnh báo xoá dịch vụ/trang đang được dùng (#120, #121)`

### T9: Kết thúc S1
- [x] `dotnet test backend/vsite.sln` (Docker) — không có Docker ⇒ ghi `Docs/DOCKER-TEST-DEBT.md`
- [x] `pnpm contract:export catalog website media` → skill `contract-sync` → `contract-diff.md` → Gate 1 (#89) _(người duyệt 2026-12-01, đã promote + `gen:api`, `brief.md` viết)_
- [x] `changelog.md` + banner `STATUS` của `06-service-design.md` (DoD) · `backend/docs/modules/media.md` §5 thêm nguồn Catalog

## 10. Session S2: Frontend (mở SAU Gate 1)

### F1: Màn "Dịch vụ" ở Portal
`pnpm gen:api`; route `apps/portal/src/routes/_authenticated.shops.$shopId.services.tsx` (mẫu
`…website.menu.tsx`, `OwnerOnlyGate`). Danh sách nhóm + dịch vụ; form (RichText Lexical đã có, Media
picker, chọn trang chi tiết từ `listPages` lọc `Composable`); sắp xếp; xoá dịch vụ **và xoá nhóm** có cảnh
báo (`usages`, R12).
- [x] MSW trước: loading · error · empty · 422 theo field · cảnh báo xoá
- [x] Smoke chạy app thật sau F1 (workflow §8) — đã chạy cùng F7 (2026-12-02)

### F2: Resolver + context
`resolveBinding(binding, data, { shopId, locale })` thuần trong `packages/builder-components/src/binding/`
theo §4: `take` vắng = tất cả; `groupId` null ≡ vắng = tất cả; bảng nguồn × filter (filter không áp dụng
⇒ bỏ qua); `PriceAsc`/`Newest` có tie-break tất định; nhóm ẩn (#121). Thêm
`pruneBindingData(tree, data, ctx)` — gom item mà các khối của một tree dùng (dùng ở F5).
`RenderContextValue.bindingData` cạnh `mediaMap` (`context.tsx:19-29`). Định dạng giá ở `service-price.ts`
(data-needs #8).
- [x] Test trước: `resolve-binding.test.ts` — mọi nhánh sort/lọc/rỗng/serviceId mất; `take` vắng ⇒ tất cả; `groupId: null` ⇒ tất cả; nguồn `ServiceGroup` bỏ qua `groupId` và `PriceAsc`; **R11** `PriceAsc` với dịch vụ không giá / chỉ `priceTo` / cùng giá; `pruneBindingData` rồi resolve ⇒ cùng kết quả như resolve trên dữ liệu đầy đủ · `service-price.test.ts`

### F3: Inspector binding-builder
Thay stub `Inspector.tsx:371-378`: chọn `source`, nhóm, sort, take theo `allowFilters` **và** bảng nguồn ×
filter (ẩn filter không áp dụng); Highlight chọn dịch vụ. Khối mới thả được đặt sẵn `take: 6`. Dữ liệu từ
endpoint Owner.
- [x] Test: chọn nguồn ⇒ op `update` đúng shape phẳng; publish không còn bị chặn vì thiếu `source` (đóng WEBSITE-007 F6 #3)

### F4: Component
`ServiceGrid01` thật (nguồn `Service` và `ServiceGroup`, ảnh `800x600,cover`, link `detailPage` qua
`resolveUrl`) + `ServiceHighlight01` mới. Rỗng ⇒ site trả `null`, editor hiện khung gợi ý; `Draft` ⇒ nhãn "Nháp".
- [x] Test SSR↔CSR snapshot + ca rỗng + ca Draft

### F5: Nối dữ liệu
`apps/web`: `fetchServices` cạnh `fetchSite` (`load-site-core.ts:74`), gọi song song, LRU theo host +
`If-None-Match` như `site-client.ts`; lỗi ⇒ coi như rỗng (G5). **Ở server**, loader chạy
`pruneBindingData(tree của trang hiện tại, data)` rồi mới đưa vào loader data ⇒ chỉ item được dùng đi vào
HTML hydrate (R14); truyền qua `site-view.tsx:35`. Portal: `editor-canvas.tsx` + `site-preview.tsx` dùng
endpoint Owner, dữ liệu đầy đủ (không cần cắt).
- [x] Test loader: lỗi bind không làm hỏng trang · trang không có khối dịch vụ ⇒ loader data không có `bindingData` item nào · 304 dùng lại LRU

### F6: Cảnh báo xoá trang
`apps/portal/src/components/website/page-list.tsx:35-44`: gọi `references` trước khi xoá, liệt kê dịch vụ.
- [x] MSW: có / không có tham chiếu

### F7: Nghiệm thu tay với BE thật
Người nghiệm thu tay với BE thật 2026-12-02: luồng tạo dịch vụ → bind → publish → site hiện chạy đúng; cảnh báo khi xoá
(dịch vụ / trang chi tiết / nhóm) có hiện. Người chốt "coi như đã nhiệm thu đủ" — mục 1, 3 và kiểm view-source dưới đây
không có ghi nhận riêng từng ca.
- [x] Sửa giá ở Portal → reload site thấy ngay, không publish
- [x] Xoá dịch vụ đang bind ⇒ cảnh báo; site ẩn khối Highlight
- [x] `Draft` chỉ thấy trong editor/preview
- [x] Xoá trang chi tiết ⇒ cảnh báo; Grid hết link
- [x] Xoá nhóm đang được lưới lọc ⇒ cảnh báo; xem nguồn HTML trang không có khối dịch vụ ⇒ không có dữ liệu dịch vụ

## 11. Đóng task (trước Gate 2)
- [x] `change-reviewer` · `review.md` (kèm "Ma sát quy trình") — [x] Integration tắt MSW thay bằng nghiệm thu tay F7 với BE thật (chưa có bộ test riêng, ghi ở review.md)
- [x] `00-INDEX` §3 dòng 9 + `step.md` §9; dòng #119–#121 ở `DECISIONS.md` sang ✅ kèm test giữ

## 12. Giả định tôi đã tự đặt (người đã duyệt 2026-11-26 — chấp nhận cả 6)

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| G1 | Redis bind cache **xoá key khi Owner ghi** (người chỉ chọn "TTL 60s") | Giữ tiêu chí "sửa xong thấy ngay"; cùng mẫu con trỏ #109 | Bỏ xoá key ⇒ trễ ≤ 60s, R4 đổi |
| G2 | `GET /api/site/services` nằm trong `catalog.v1.json` | Mỗi module một tài liệu OpenAPI | Chuyển sang `website.v1` nếu muốn mọi `/site/*` một chỗ |
| G3 | BE **không** kiểm `serviceId`/`groupId` tồn tại khi lưu draft | Website không được biết Catalog (#120); dữ liệu mất thì khối ẩn (#121) | Phải thêm port Catalog → validator của Website |
| G4 | Xoá **mềm** trang ⇒ set `DetailPageId` NULL ngay, không chờ purge 7 ngày (#118) | Trang đã xoá không render, link chết ngay | Giữ tới purge thì FE tự bỏ link (đã có: trang không có trong snapshot ⇒ bỏ) |
| G5 | Gọi bind ở SSR lỗi ⇒ coi như rỗng, trang vẫn render | Site không sập vì dữ liệu phụ | Đổi thành 5xx |
| G6 | Reorder không kiểm tra đồng thời | Đã chốt last-write-wins | — |

## 13. Verification tổng
- `pnpm build && pnpm test` xanh; `pnpm gen:registry` không tạo diff; `dotnet test backend/vsite.sln` xanh (hoặc nợ Docker ghi đúng quy ước)
- `contract.lock` có `catalog.v1.json`; Gate 1 đã duyệt
- F7 4/4 ĐẠT với BE thật
