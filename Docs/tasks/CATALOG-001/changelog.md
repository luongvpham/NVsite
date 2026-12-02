# CATALOG-001 — changelog (Bước 9: `Service` + Binding Resolver)

> Trạng thái: **S0 (Registry) + S1 (Backend) xong, Gate 1 duyệt 2026-12-01** (promote + `gen:api`; Registry duyệt chính thức cùng lúc).
> S2 (Frontend) chưa mở — xem `brief.md`.
> Spec: `DesignIdeal/06-service-design.md` · plan: `plan.md` · nhu cầu dữ liệu: `data-needs.md` · quyết định #119–#121.

## Lệch có chủ đích (so với `06` và plan)

| # | Lệch | Lý do | Ai chốt |
|---|---|---|---|
| 1 | Giá trị `binding` trong tree là **phẳng** `{ source, groupId?, sort?, take? }` / `{ source, serviceId }`, không còn `{ filters }`; key ngoài `source` ∪ `allowFilters` bị từ chối ở cả Zod (`.strict()`) lẫn JSON Schema (`additionalProperties:false`) | plan §4 | người |
| 2 | Binding hỏng (thiếu `source`, `null`, nguồn không khai, `Review`) giờ ra **hai** mã: `BINDING_SOURCE_NOT_ALLOWED` + `PROP_INVALID` — 5 fixture Tree dùng chung FE+BE đã cập nhật | hệ quả của #1: schema có `source` required + enum | người (2026-12-01) |
| 3 | `ShopServiceGroup` **không kế thừa base entity**: `int Id` identity, cài `IShopScoped` trực tiếp, tự giữ `CreatedAt`/`UpdatedAt`, **không** audit-by-user, **xoá cứng** (FK `service.(group_id, shop_id)` `SET NULL (group_id)`) | `binding.groupId` là int, mọi base có `Guid Id` | người (2026-11-27) |
| 4 | Không có cột `ViewCount` | data-needs câu #5 | người |
| 5 | Giá là `numeric(12,0)` — số nguyên VND | A1 ở `contract-diff.md` | agent (Gate 1) |
| 6 | Slug tự sinh viết trong Catalog (`CatalogSlugs`), không dùng `SlugRules` của Website | `SlugRules` là luật route trang (locale, trang hệ thống, reserved), không có hàm sinh slug; bảng dấu viết tay vì API chạy `InvariantGlobalization=true` | agent |
| 7 | Ảnh dịch vụ/nhóm: chọn bản Library có sẵn, BE render phái sinh còn thiếu **trong request** qua Public Contract mới của Media `IBusinessImageDerivatives` | plan §4 "không có endpoint upload riêng" | người (hướng) · agent (hình) |
| 8 | T7 **không** thêm kiểm filter vào `PageTreeValidator.CheckBinding` / `builder-core/props.ts` như plan viết: JSON Schema + Zod sinh từ S0 đã chặn đủ R6 (`PROP_INVALID` đúng path node); thêm nữa sẽ ra lỗi kép. Chỉ thêm `TreePropRule.AllowFilters` + test R6 hai phía | tránh trùng | agent — **người rà ở Gate 2** |
| 9 | Shop `Suspended` gọi `GET /api/site/services` ⇒ 200 rỗng, không ETag; `Closed` ⇒ 404 `SITE_NOT_FOUND` | Q3 ở `contract-diff.md` | người (2026-12-01) |
| 10 | Ảnh vẫn hiện trên site khi Owner xoá mềm bản Library mà dịch vụ còn dùng (đọc qua phái sinh còn sống, như logo shop) | không cần `IgnoreQueryFilters()` (#108) | agent (A9) |
| 11 | Ghim tên `ak_page_id_shop_id` / `ak_media_asset_id_shop_id` bằng `HasName` | thêm FK ghép mới làm NamingConventions đổi tên alternate key sẵn có (lấy tên DbSet) ⇒ migration sẽ drop/add constraint mà FK khác đang dựa | agent |

## Đã làm (S1 — backend)

- **Module `Catalog`** (`dependsOn: Shop, Media, Website`, #120), document OpenAPI `catalog`, `backend/docs/modules/catalog.md`.
- **Entity + migration `AddCatalogServices`**: `shop_service_group`, `service`; 4 FK ghép cùng shop `ON DELETE SET NULL (cột)` bằng SQL sửa tay
  (model khai `Restrict` cùng tên); `ux_service_slug` lọc `NOT is_deleted`; CHECK status/giá/thời lượng/mô tả ≤ 5 000.
- **CRUD** nhóm (`/service-groups`, trần 20) và dịch vụ (`/services`, trần 100, xoá mềm), reorder, 422 theo field `params.errors[]`.
- **Ảnh**: `ServiceImageUsageSource` (job #117 thấy ảnh đang dùng), `ServiceImageReferenceSource` + `MediaReferenceKind.Service/ServiceGroup`.
- **Dữ liệu bind** (#119): `GET /api/site/services` (Host, Redis 60 s, ETag/304, trạng thái shop trước cache, Redis lỗi ⇒ DB) và
  `GET …/services/binding-data` (Owner, + `Draft`). Key xoá **sau commit** ở mọi lệnh ghi (`CatalogCommit`).
- **Cảnh báo xoá** (#120): port Website `IServiceBindingUsageFinder` (jsonb trong SQL, draft trang sống + bản publish current) cho
  `…/services/{id}/usages`, `…/service-groups/{id}/usages`; port Website `IPageReferenceSource` (Catalog cài) cho
  `…/website/pages/{pageId}/references`; xoá mềm trang ⇒ `DetailPageId` NULL cùng transaction, xoá key cache sau commit.
- `PublishedSiteBoundaryTests` cấm `GET /api/site` chạm `Services`/`ShopServiceGroups` (#109).

## Đã làm (S2 — frontend, F1–F6)

- **F2 Resolver** (`packages/builder-components/src/binding/`): `resolveBinding` thuần theo bảng nguồn × filter (`filters.ts` — một hằng cho resolver
  và Inspector), `pruneBindingData` (R14), `bindingMediaMap` (phái sinh `800x600,cover` → `mediaMap`, #88), `service-price.ts`.
  `RenderContextValue` thêm `bindingData` + `editing`; `RenderContextProvider` gộp ảnh bind vào `mediaMap`.
- **F4 Component**: `ServiceGrid01` (nguồn `Service`/`ServiceGroup`) + `ServiceHighlight01` thật. Rỗng ⇒ site `null`, editor/preview (`editing`) khung gợi ý;
  `Draft` ⇒ nhãn "Nháp"; link chi tiết chỉ khi `resolveUrl` ≠ `#` (trang còn trong snapshot).
- **F3 Inspector** `binding-builder` (`inspector/BindingBuilder.tsx`): chọn nguồn/nhóm/sắp xếp/số lượng/dịch vụ theo `allowFilters` ∩ bảng nguồn × filter;
  phát giá trị phẳng; lần đầu chọn nguồn ⇒ `take: 6`. Portal cấp `bindingOptions` từ `useOwnerBindingData` (một query dùng chung canvas/preview/Inspector).
- **F5 Nối dữ liệu**: `apps/web/src/server/services-client.ts` (LRU theo host + `If-None-Match`, không ETag ⇒ không cache); `load-site-core` gọi **sau**
  `fetchSite`, chỉ khi trang hiện tại có khối dịch vụ, rồi `pruneBindingData` ⇒ `bindingData` trong loader data; lỗi ⇒ rỗng (G5). Portal: canvas + preview dùng endpoint Owner.
- **F1 Màn "Dịch vụ"** (`/shops/$shopId/services`, `OwnerOnlyGate`; link ở màn Sửa shop): nhóm + dịch vụ, form (Lexical qua Inspector, Media picker `mode="library"`,
  trang chi tiết chỉ `Composable`), sắp xếp ↑↓ gửi đủ id, xoá có cảnh báo `usages` (dịch vụ và nhóm), 422 theo ô (`lib/catalog-validation.ts`).
- **F6**: `page-list.tsx` gọi `getPageReferences` trước khi xoá trang; sau xoá làm mới `listServices` + `binding-data`.
- MSW mặc định của Portal thêm `getCatalogMock()`.

### Giả định FE tôi đã tự đặt (người rà ở Gate 2)

| # | Giả định | Vì sao |
|---|---|---|
| F-A1 | Loader `apps/web` gọi `fetchServices` **tuần tự sau** `fetchSite` và chỉ khi trang có khối dịch vụ — **không** song song như plan §F5 viết | Cần cây trang để biết có khối không; trang không có khối không tốn request BE nào (R14). Đổi lại +1 RTT cho trang có khối (LRU/304 giảm nhẹ) |
| F-A2 | `ServiceHighlight` có `serviceId` ⇒ trả đúng dịch vụ đó, bỏ qua mọi filter khác | `allowFilters` của Highlight chỉ có `serviceId` |
| F-A3 | Nguồn `ServiceGrid` = `ServiceGroup` hiển thị **thẻ nhóm** (tên, ảnh, mô tả), không link (nhóm chưa có trang đích) | Plan §4 hoãn `serviceGroup:{id}` |
| F-A4 | Giá hiển thị `300.000đ – 500.000đ` / `Từ …` / `Đến …` (dấu chấm hàng nghìn, tự viết, không dùng `Intl`) | SSR ↔ CSR phải ra cùng chuỗi; data-needs #8 chỉ nói "định dạng giá" |
| F-A5 | ~~Giới hạn độ dài form tự đặt~~ → **sửa sau review:** dùng đúng hằng số BE (tên dịch vụ 200, mô tả ngắn 500, ghi chú giá 200; nhóm: tên 120, mô tả 500) | Contract không xuất `maxLength`; BE là nguồn sự thật |
| F-A6 | Reorder bằng nút ↑↓ (không kéo-thả) | Đủ cho ≤ 100 dịch vụ/≤ 20 nhóm, tránh kéo thêm dnd vào màn mới |

## Chưa làm xong

1. ~~Gate 1~~ — xong 2026-12-01.
2. ~~S2 F1–F6~~ — xong. ~~F7~~ — người nghiệm thu tay với BE thật 2026-12-02 (xem `plan.md` §10 F7). `change-reviewer` xong → [`review.md`](review.md); sửa C1 (Highlight thiếu `serviceId` làm lộ mọi dịch vụ vào HTML), W1 (độ dài form), W4, W6; `00-INDEX`/`step.md`/`DECISIONS`/banner `06` đã cập nhật. Còn nợ ở `review.md` "Nợ còn lại".
   Ghi chú khi chạy thật: lỗi "Đã có lỗi xảy ra" ban đầu là thiếu `ROOT_DOMAIN` trong `apps/web/.env` (cấu hình máy, không phải bug code).
   UI còn thô — làm đẹp để task khác.
3. **Nợ đã chấp nhận (người 2026-12-01):** `registry.lock.json` chưa bảo vệ `allowFilters` — bỏ một filter khỏi manifest sẽ làm cây đã
   lưu không qua validate mà `check-additive` không báo. Cần làm trước khi manifest có binding được sửa lần đầu.
