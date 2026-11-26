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

CATALOG-001 đang làm (S1 — backend). Plan: `Docs/tasks/CATALOG-001/plan.md`. Quyết định: **#119** (Binding Resolver — endpoint
công khai theo Host, Redis 60 s, resolver thuần ở FE), **#120** (`Catalog.dependsOn += Website`; Website công bố port, Catalog
hiện thực), **#121** (hiển thị theo `Status`, khối rỗng ẩn, xoá mềm + cảnh báo).

## 2. Ranh giới

- `Catalog → Shop, Media, Website` (`Docs/architecture/dependency-map.json`). **Website không tham chiếu Catalog**: cảnh báo xoá
  trang/dịch vụ đi qua port do Website khai (`Vsite.Application.Website.Interfaces`), Catalog cài ở `Vsite.Infrastructure.Catalog`.
- Ảnh: Catalog cài `IMediaUsageSource`/`IMediaReferenceSource` của Media (job dọn ảnh mồ côi #117 phải thấy ảnh dịch vụ đang dùng).
- `GET /api/site` (Website) **không** chạm bảng Catalog (#109, `PublishedSiteBoundaryTests`) — dữ liệu bind sống đi endpoint riêng.
