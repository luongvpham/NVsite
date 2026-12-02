# Catalog — vsite

> 📌 **Mọi đường dẫn endpoint tương đối với prefix `/api`** (#91).

## 0. Đọc trước khi viết dòng code nào — `Listing` ≠ `Service` ≠ `Product`

`backend/CLAUDE.md` gọi đây là "chỗ dễ nhầm nhất trong toàn hệ". Ba khái niệm **không auto-map** (#38), bảng và enum
**tách hoàn toàn** (#40) — chỉ chung module.

| | `Listing` | `Service` | `Product` |
|---|---|---|---|
| Module | `Marketplace` (Phase 1) | **`Catalog`** (Bước 9, CATALOG-001) | **`Catalog`** (Bước 10, chưa code) |
| Là gì | Tin đăng trên marketplace vsite (tìm theo bản đồ) | Dịch vụ trên **website riêng** của shop (spa, salon…) | Sản phẩm bán trên website riêng của shop |
| Ai thấy | Khách tìm kiếm trên `vsite.vn` | Khách xem **Shop Site** qua component bind (`ServiceGrid`, `ServiceHighlight`) | Khách xem Shop Site |
| Phân loại | `ServiceCategory` (taxonomy toàn cục vsite, shop chỉ chọn node lá) | `ShopServiceGroup` (nhóm **phẳng** do shop tự đặt) | `ShopProductCategory` (cây do shop tự vẽ) |
| `Review` | ✅ neo vào `Listing` | ❌ **tuyệt đối không** (Site không có `Review`, #65) | ❌ |
| Ảnh | `ImageUrls text[]` (#79) | `MediaAsset` bản Library + phái sinh `For("Service")` | `ImageUrls text[]` (#79) |
| Enum trạng thái | của Marketplace | `ServiceStatus` (`Draft`·`Active`·`Hidden`) — riêng | riêng (Bước 10) |

## 1. Trạng thái

CATALOG-001: **S1 (backend) đã code, chờ Gate 1**; S2 (frontend) chưa mở. Changelog: `Docs/tasks/CATALOG-001/changelog.md`. Plan: `Docs/tasks/CATALOG-001/plan.md`. Quyết định: **#119** (Binding Resolver — endpoint
công khai theo Host, Redis 60 s, resolver thuần ở FE), **#120** (`Catalog.dependsOn += Website`; Website công bố port, Catalog
hiện thực), **#121** (hiển thị theo `Status`, khối rỗng ẩn, xoá mềm + cảnh báo).

## 2. Ranh giới

- `Catalog → Shop, Media, Website` (`Docs/architecture/dependency-map.json`). **Website không tham chiếu Catalog**: cảnh báo xoá
  trang/dịch vụ đi qua port do Website khai (`Vsite.Application.Website.Interfaces`), Catalog cài ở `Vsite.Infrastructure.Catalog`.
- Ảnh: Catalog cài `IMediaUsageSource`/`IMediaReferenceSource` của Media (job dọn ảnh mồ côi #117 phải thấy ảnh dịch vụ đang dùng).
- `GET /api/site` (Website) **không** chạm bảng Catalog (#109, `PublishedSiteBoundaryTests`) — dữ liệu bind sống đi endpoint riêng.

## 3. Entity

| Entity | Base | Id | Xoá | Ghi chú |
|---|---|---|---|---|
| `ShopServiceGroup` | **không** base — cài `IShopScoped` trực tiếp | `int` identity (= `binding.groupId`) | **cứng** | tự giữ `CreatedAt`/`UpdatedAt`, không audit-by-user (lệch có chủ đích, người chốt 2026-11-27) |
| `Service` | `TenantAuditableEntity` | `Guid` | mềm (#121) | `Status` = `ServiceStatus` (`Draft`/`Active`/`Hidden`, string) |

FK ghép cùng shop (#92), cả bốn **`ON DELETE SET NULL (cột)`** — SQL sửa tay trong migration `AddCatalogServices` (model khai
`Restrict` cùng tên FK để không drift). **Đừng sinh lại migration mà mất đoạn SQL đó**: job dọn ảnh #117 và purge trang xoá cứng đích.

## 4. Endpoint (đều Owner — `CATALOG_OWNER_REQUIRED`, trừ dòng cuối)

`/shops/{shopId}/service-groups` (list/create/update/delete/`order`/`{id}/usages`) · `/shops/{shopId}/services`
(list/create/update/delete/`order`/`{id}/usages`/`binding-data`) · `GET /site/services` (**công khai**, theo Host).

- **Lưu luôn qua `CatalogCommit`**: `MediaAssetWriter.SaveChangesAsync` (dọn file phái sinh nếu lưu lỗi) rồi xoá key
  `site:services:{shopId:N}` **sau commit** (R13). Lệnh ghi mới của Catalog phải đi qua đây.
- Ảnh: `imageAssetId` là bản Library của shop; `IBusinessImageDerivatives` (Media) bảo đảm phái sinh `For("Service")`/`For("ServiceGroup")`.
- 422 theo field: `CatalogUnprocessableException` ⇒ `params.errors[] { path, code, message }`; "không tồn tại" và "của shop khác" cùng một mã (R2).
- Trần: 20 nhóm, 100 dịch vụ (`CatalogLimits`).

## 5. Port qua module

| Port | Khai ở | Cài ở | Dùng cho |
|---|---|---|---|
| `IMediaUsageSource`, `IMediaReferenceSource` | Media | `Infrastructure/Catalog/ServiceImageSources.cs` | job ảnh mồ côi #117, cảnh báo xoá ảnh |
| `IBusinessImageDerivatives` | Media | `Application/Media/BusinessImageDerivatives.cs` | phái sinh ảnh dịch vụ/nhóm |
| `IServiceBindingUsageFinder` | Website | `Infrastructure/Website/ServiceBindingUsageFinder.cs` (jsonb trong SQL) | `…/usages` |
| `IPageReferenceSource` | Website | `Infrastructure/Catalog/ServiceDetailPageReferenceSource.cs` | cảnh báo xoá trang + gỡ `DetailPageId` khi xoá mềm trang |
