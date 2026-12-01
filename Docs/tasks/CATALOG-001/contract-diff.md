# CATALOG-001 — contract diff

> **Gate 1 đã duyệt 2026-12-01** (người: "ok duyệt" — chấp nhận Q1–Q4 theo đề xuất). Đã promote `catalog.v1`/`website.v1`/`media.v1`
> (`approvedBy: VietLuong Pham`) + `pnpm gen:api`. Sau duyệt đổi một chi tiết không ảnh hưởng shape: tag của `getPublicServiceBindingData`
> `Site` → `Catalog` (trùng tag `Site` của website.v1 ⇒ barrel api-sdk có hai `getSiteMock`). Sinh bằng
> `node tools/contract-sync/diff-report.mjs CATALOG-001 catalog website media`, phần dưới "UNCHANGED" điền tay.

## ⚠️ BREAKING / REMOVED
- **BREAKING** `GET /api/shops/{shopId}/media/library/{assetId}/references` (media.v1.json) — chưa deploy production thì cứ sửa BE + regen FE, KHÔNG tạo v2:
  - ~ schema 'MediaReferenceKind' đổi (enum/type/items/allOf…)

## NEW_ENDPOINT
- GET /api/shops/{shopId}/service-groups
- POST /api/shops/{shopId}/service-groups
- PUT /api/shops/{shopId}/service-groups/order
- DELETE /api/shops/{shopId}/service-groups/{groupId}
- PUT /api/shops/{shopId}/service-groups/{groupId}
- GET /api/shops/{shopId}/service-groups/{groupId}/usages
- GET /api/shops/{shopId}/services
- POST /api/shops/{shopId}/services
- GET /api/shops/{shopId}/services/binding-data
- PUT /api/shops/{shopId}/services/order
- DELETE /api/shops/{shopId}/services/{serviceId}
- PUT /api/shops/{shopId}/services/{serviceId}
- GET /api/shops/{shopId}/services/{serviceId}/usages
- GET /api/site/services
- GET /api/shops/{shopId}/website/pages/{pageId}/references

## ADDITIVE
(không có)

## UNCHANGED
25 operation không đổi.

---

## Endpoint mới

Document `catalog` (mới — `catalog.v1.json`, cần thêm dòng `contract.lock` khi promote), tag `Catalog` (kể cả `getPublicServiceBindingData`); riêng `getPageReferences` ở document `website`.

| operationId | Method + path | OK | Lỗi khai |
|---|---|---|---|
| `listServiceGroups` | `GET /api/shops/{shopId}/service-groups` | 200 `ServiceGroupDto[]` | 401 · 403 `CATALOG_OWNER_REQUIRED` |
| `createServiceGroup` | `POST /api/shops/{shopId}/service-groups` | 201 `ServiceGroupDto` | 401 · 403 · 409 · 422 |
| `reorderServiceGroups` | `PUT /api/shops/{shopId}/service-groups/order` | 200 `ServiceGroupDto[]` | 401 · 403 · 422 `SERVICE_GROUP_ORDER_INVALID` |
| `updateServiceGroup` | `PUT /api/shops/{shopId}/service-groups/{groupId}` | 200 `ServiceGroupDto` | 401 · 403 · 404 `SERVICEGROUP_NOT_FOUND` · 422 |
| `deleteServiceGroup` | `DELETE /api/shops/{shopId}/service-groups/{groupId}` (xoá cứng) | 204 | 401 · 403 · 404 |
| `getServiceGroupUsages` | `GET /api/shops/{shopId}/service-groups/{groupId}/usages` | 200 `BindingUsageDto[]` | 401 · 403 · 404 |
| `listServices` | `GET /api/shops/{shopId}/services` | 200 `ServiceDto[]` | 401 · 403 |
| `createService` | `POST /api/shops/{shopId}/services` | 201 `ServiceDto` | 401 · 403 · 409 · 422 |
| `getOwnerServiceBindingData` | `GET /api/shops/{shopId}/services/binding-data` | 200 `ServiceBindingDataDto` | 401 · 403 |
| `reorderServices` | `PUT /api/shops/{shopId}/services/order` | 200 `ServiceDto[]` | 401 · 403 · 422 `SERVICE_ORDER_INVALID` |
| `updateService` | `PUT /api/shops/{shopId}/services/{serviceId}` | 200 `ServiceDto` | 401 · 403 · 404 `SERVICE_NOT_FOUND` · 422 |
| `deleteService` | `DELETE /api/shops/{shopId}/services/{serviceId}` (xoá mềm) | 204 | 401 · 403 · 404 |
| `getServiceUsages` | `GET /api/shops/{shopId}/services/{serviceId}/usages` | 200 `BindingUsageDto[]` | 401 · 403 · 404 |
| `getPublicServiceBindingData` | `GET /api/site/services` (theo Host, tag `Catalog`) | 200 `ServiceBindingDataDto` · 304 | 404 `SITE_NOT_FOUND` |
| `getPageReferences` | `GET /api/shops/{shopId}/website/pages/{pageId}/references` | 200 `PageReferencesDto` | 401 · 403 `WEBSITE_OWNER_REQUIRED` · 404 `PAGE_NOT_FOUND` |

**Mã 422 theo field** (`params.errors[] { path, code, message }`, `error_code` cấp trên = mã của lỗi đầu): `SERVICE_GROUP_SLUG_TAKEN` (`/slug`) ·
`SERVICE_GROUP_IMAGE_INVALID` (`/imageAssetId`) · `SERVICE_GROUP_LIMIT_REACHED` (path rỗng) · `SERVICE_SLUG_TAKEN` · `SERVICE_IMAGE_INVALID` ·
`SERVICE_GROUP_INVALID` (`/groupId`) · `SERVICE_DETAIL_PAGE_INVALID` (`/detailPageId`) · `SERVICE_PRICE_RANGE_INVALID` (`/priceTo`) ·
`SERVICE_DESCRIPTION_TOO_LONG` (`/description`) · `SERVICE_LIMIT_REACHED`. Lỗi hình thức (độ dài, khuôn slug, giá âm/lẻ) là
`422 VALIDATION_ERROR` của ValidationBehavior (không có `params.errors`).

**Schema mới (catalog):**

| Schema | Field |
|---|---|
| `ServiceGroupDto` | `id: integer` (chính là `binding.groupId`) · `name` · `slug` · `description?` · `image: MediaAssetDto?` (bản Library) · `sortOrder` · `isVisible` · `serviceCount` · `createdAt` · `updatedAt?` |
| `ServiceDto` | `id: uuid` · `groupId: integer?` · `name` · `slug` · `shortDescription?` · `description?` (HTML đã sanitize `basic`) · `priceFrom?`/`priceTo?` (số nguyên VND) · `priceNote?` · `durationMinutes?` · `image: MediaAssetDto?` · `detailPageId?` · `status: ServiceStatus` · `isFeatured` · `sortOrder` · `createdAt` · `updatedAt?` |
| `ServiceStatus` | `Draft` · `Active` · `Hidden` |
| `CreateServiceGroupCommand` / `UpdateServiceGroupRequest` | `name` · `slug?` (null: tạo ⇒ tự sinh, sửa ⇒ giữ) · `description?` · `imageAssetId?` · `isVisible` |
| `CreateServiceCommand` / `UpdateServiceRequest` | `name` · `status` · `slug?` · `groupId?` · `shortDescription?` · `description?` · `priceFrom?` · `priceTo?` · `priceNote?` · `durationMinutes?` · `imageAssetId?` · `detailPageId?` · `isFeatured` (PUT = thay toàn bộ) |
| `ReorderServiceGroupsRequest` / `ReorderServicesRequest` | `ids: integer[]` / `ids: uuid[]` — đúng mọi phần tử hiện có |
| `ServiceBindingDataDto` | `groups: BindingServiceGroupDto[]` · `services: BindingServiceDto[]` |
| `BindingServiceGroupDto` | `id` · `name` · `slug` · `description?` · `image: BindingImageDto?` · `sortOrder` — chỉ nhóm đang hiện |
| `BindingServiceDto` | như `ServiceDto` trừ `detailPageId`/`updatedAt`, thêm `detailPage: { pageId }?` (chỉ khi trang còn sống) · `status` |
| `BindingImageDto` | `assetId` (bản Library) · `altText?` · `derivatives: { id, preset, storageKey, width, height }[]` (bộ `For("Service")`/`For("ServiceGroup")`) |
| `BindingUsageDto` | `pageId` · `pageTitle` · `where: BindingUsageWhere` (`Draft` · `Published`) |

**Schema đổi:** `MediaReferenceKind` (media) thêm `Service`, `ServiceGroup`; `MediaReferenceDto` thêm `serviceId?`, `serviceGroupId?`, `name?`.
**Website:** `PageReferencesDto { references: PageReferenceDto[] }`, `PageReferenceDto { kind: Service, id: uuid, name }`.

Orval chạy thử trên staging (thư mục tạm): **không** type trùng hậu tố số — lần chạy đầu có `ServiceStatus2` (tham số mặc định
`Status = Draft` sinh thêm một schema có `default`), đã sửa bằng cách bỏ mặc định (`status` bắt buộc trong body; thiếu ⇒ `Draft`).

⚠️ Khi promote + `gen:api`: `apps/portal/src/components/media/media-library-picker.tsx` `describeReference` có `switch` vét cạn không
`default` ⇒ `pnpm typecheck` báo TS2366 cho tới khi thêm hai case `Service`/`ServiceGroup` (cố ý — đó là lý do nhãn BREAKING). Việc này
thuộc S2 (F1), làm trong cùng nhánh ngay sau `gen:api`.

## Auth policy

Mọi route `/api/shops/{shopId}/service-groups*` và `/services*`: `RequireAuthorization(RequireGlobalScope)` + `RequireShopOwner("CATALOG_OWNER_REQUIRED")` —
**chỉ Owner**, đọc lẫn ghi. `getPageReferences`: như mọi route website (`WEBSITE_OWNER_REQUIRED`). `ShopId` chỉ từ route + `ITenantContext`,
không có trong body (#21.4). `getPublicServiceBindingData`: `AllowAnonymous`, shop suy từ **Host** (#108); query string, `X-Forwarded-Host`
và token đều bị bỏ qua (R1, `CatalogPublicBindingTenantTests`).

## Giả định tôi đã tự đặt (không hỏi)

| # | Giả định | Nếu sai thì |
|---|---|---|
| A1 | Giá là **số nguyên VND** `numeric(12,0)`, 0 ≤ giá ≤ 999 999 999 999; số lẻ ⇒ 422 | Đổi precision + validator |
| A2 | `durationMinutes` 1–1440 | Nới hằng ở validator |
| A3 | HTML mô tả **thô** ≤ 50 000 ký tự (chặn payload trước sanitizer); trần thật 5 000 **sau** sanitize | Đổi hằng |
| A4 | PUT dịch vụ/nhóm = thay toàn bộ (field vắng ⇒ null); riêng `slug` null ⇒ giữ slug cũ | Đổi sang PATCH |
| A5 | Reorder phải gửi **đúng mọi** id hiện có (không gửi một phần) | — |
| A6 | Ảnh: id phải là bản **Library** còn sống của shop; BE render phái sinh còn thiếu ngay trong request. Thêm Public Contract của Media `IBusinessImageDerivatives` | — |
| A7 | `binding-data` của Owner cũng chỉ trả nhóm **đang hiện** (nhóm ẩn bị loại khỏi bộ lọc, #121) | Trả cả nhóm ẩn kèm `isVisible` |
| A8 | `ETag` = 16 byte đầu SHA-256 của payload, so sánh yếu như `GET /api/site`; `Cache-Control: no-cache` | — |
| A9 | Ảnh vẫn hiện trên site khi Owner xoá mềm bản Library mà dịch vụ còn dùng (đi qua phái sinh còn sống — như logo); khi đó `altText` null | Ẩn ảnh |
| A10 | `params` của 422 không có type trong OpenAPI (`ProducesValidationProblem`) — như các route website | Việc chung, ngoài task |

## Câu hỏi cần anh quyết

| # | Câu hỏi | Đề xuất |
|---|---|---|
| Q1 | `MediaReferenceDto` thêm `serviceId?` / `serviceGroupId?` / `name?` (tên dịch vụ/nhóm) để Portal in "Ảnh của dịch vụ X". Tên field có ổn? (`pageTitle` cũ dành cho trang) | Giữ như hiện tại |
| Q2 | `BindingUsageDto.where` là enum `Draft` / `Published` (PascalCase như mọi enum, #19) — `data-needs.md` viết chữ thường `draft` / `published` | Giữ PascalCase |
| Q3 | Shop `Suspended` gọi `GET /api/site/services` ⇒ **200 rỗng, không ETag** (không lộ dữ liệu; `GET /api/site` đã trả trang tạm ngưng). `Closed`/không có ⇒ 404 `SITE_NOT_FOUND`. Plan ghi "cùng hành vi `GET /api/site`" | Giữ 200 rỗng |
| Q4 | Shape ảnh của dữ liệu bind: `{ assetId, altText, derivatives[{ id, preset, storageKey, width, height }] }` — FE đưa phái sinh vào `mediaMap` rồi `resolveImage(id, preset)` | Giữ |

## Người duyệt đã quyết

| Quyết định | Ở đâu |
|---|---|
| Endpoint công khai riêng theo Host, Redis 60 s + xoá sau commit, ETag/304, resolver ở FE | #119 |
| `Catalog → Website`; Website công bố port (`IServiceBindingUsageFinder`, `IPageReferenceSource`), Catalog cài | #120 |
| Hiển thị theo `Status`; xoá mềm dịch vụ + cảnh báo không chặn | #121 |
| `ShopServiceGroup.Id` int, xoá cứng nhóm (người chốt 2026-11-27) | `plan.md` §4 "Chốt trong S1" |
| Q1–Q4 chấp nhận theo đề xuất; Registry S0 duyệt chính thức (giữ lỗi kép `BINDING_SOURCE_NOT_ALLOWED` + `PROP_INVALID`; lock chưa bảo vệ `allowFilters` — chấp nhận, ghi nợ) — 2026-12-01 | người |
