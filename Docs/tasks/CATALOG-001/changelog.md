# CATALOG-001 — changelog (Bước 9: `Service` + Binding Resolver)

> Trạng thái: **S0 (Registry) + S1 (Backend) xong, dừng ở Gate 1** (`contract-diff.md` có câu hỏi Q1–Q4). S2 (Frontend) chưa mở.
> Registry (S0) người **tạm duyệt** 2026-11-27, duyệt chính thức gộp với Gate 1.
> Spec: `DesignIdeal/06-service-design.md` · plan: `plan.md` · nhu cầu dữ liệu: `data-needs.md` · quyết định #119–#121.

## Lệch có chủ đích (so với `06` và plan)

| # | Lệch | Lý do | Ai chốt |
|---|---|---|---|
| 1 | Giá trị `binding` trong tree là **phẳng** `{ source, groupId?, sort?, take? }` / `{ source, serviceId }`, không còn `{ filters }`; key ngoài `source` ∪ `allowFilters` bị từ chối ở cả Zod (`.strict()`) lẫn JSON Schema (`additionalProperties:false`) | plan §4 | người |
| 2 | Binding hỏng (thiếu `source`, `null`, nguồn không khai, `Review`) giờ ra **hai** mã: `BINDING_SOURCE_NOT_ALLOWED` + `PROP_INVALID` — 5 fixture Tree dùng chung FE+BE đã cập nhật | hệ quả của #1: schema có `source` required + enum | **chờ người duyệt** (câu hỏi S0) |
| 3 | `ShopServiceGroup` **không kế thừa base entity**: `int Id` identity, cài `IShopScoped` trực tiếp, tự giữ `CreatedAt`/`UpdatedAt`, **không** audit-by-user, **xoá cứng** (FK `service.(group_id, shop_id)` `SET NULL (group_id)`) | `binding.groupId` là int, mọi base có `Guid Id` | người (2026-11-27) |
| 4 | Không có cột `ViewCount` | data-needs câu #5 | người |
| 5 | Giá là `numeric(12,0)` — số nguyên VND | A1 ở `contract-diff.md` | agent (Gate 1) |
| 6 | Slug tự sinh viết trong Catalog (`CatalogSlugs`), không dùng `SlugRules` của Website | `SlugRules` là luật route trang (locale, trang hệ thống, reserved), không có hàm sinh slug; bảng dấu viết tay vì API chạy `InvariantGlobalization=true` | agent |
| 7 | Ảnh dịch vụ/nhóm: chọn bản Library có sẵn, BE render phái sinh còn thiếu **trong request** qua Public Contract mới của Media `IBusinessImageDerivatives` | plan §4 "không có endpoint upload riêng" | người (hướng) · agent (hình) |
| 8 | T7 **không** thêm kiểm filter vào `PageTreeValidator.CheckBinding` / `builder-core/props.ts` như plan viết: JSON Schema + Zod sinh từ S0 đã chặn đủ R6 (`PROP_INVALID` đúng path node); thêm nữa sẽ ra lỗi kép. Chỉ thêm `TreePropRule.AllowFilters` + test R6 hai phía | tránh trùng | agent — **người rà ở Gate 2** |
| 9 | Shop `Suspended` gọi `GET /api/site/services` ⇒ 200 rỗng, không ETag; `Closed` ⇒ 404 `SITE_NOT_FOUND` | Q3 ở `contract-diff.md` | **chờ người** |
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

## Chưa làm xong

1. **Gate 1** — `contract-diff.md` Q1–Q4 chờ người; chưa promote `catalog.v1.json` (+ dòng `contract.lock`), chưa `gen:api`, chưa `brief.md`.
2. **S2 (Frontend)** — F1–F7 của plan: màn "Dịch vụ", resolver, Inspector binding-builder, `ServiceGrid01`/`ServiceHighlight01` thật,
   nối dữ liệu SSR + preview, cảnh báo xoá trang. Sau `gen:api`: `media-library-picker.tsx` `describeReference` phải thêm case
   `Service`/`ServiceGroup` (switch vét cạn ⇒ TS2366).
3. Câu hỏi Registry từ S0: (a) lỗi kép ở mục #2; (b) `registry.lock.json` chưa bảo vệ `allowFilters` — bỏ một filter khỏi manifest sẽ làm
   cây đã lưu không qua validate mà `check-additive` không báo.
4. Nghiệm thu tay F7 với BE thật.
