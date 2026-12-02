# CATALOG-001 — FE brief (Bước 9: `Service` + Binding Resolver)

> Session BE viết file này sau Gate 1 (người duyệt 2026-12-01). Việc FE làm theo [`plan.md`](plan.md) §10 (F1–F7). File này
> **trỏ** tới contract và chỉ ghi những gì S0/S1 làm khác hoặc cụ thể hơn plan.

## Contract

Đã promote và đã chạy `pnpm gen:api`. Chi tiết thay đổi: [`contract-diff.md`](contract-diff.md). Theo `contracts/contract.lock`
(`taskId: CATALOG-001`):

| File | sha256 |
|---|---|
| `contracts/openapi/catalog.v1.json` (mới) | `cb45a4899a59db117d8c11940e8a8a6a17dbc75be1c384460ce79fd73cabe6bd` |
| `contracts/openapi/website.v1.json` | `dd49dba88dccf38dae3b75ac647d0548d6691932af7d154f470e0f6686e1d5ad` |
| `contracts/openapi/media.v1.json` | `d9f764e520e2818fc04b1afa9dd82c9ef0773a4318fd919ae6c24432db7ee617` |

SDK ở `packages/api-sdk/src/generated/catalog/` (hook `useListServices`, `useCreateService`, `useGetOwnerServiceBindingData`,
`useGetPublicServiceBindingData`…). Mọi endpoint Catalog có tag `Catalog`, kể cả endpoint công khai `GET /api/site/services`.
Lý do: nếu dùng tag `Site` thì barrel sinh ra hai `getSiteMock`. `media-library-picker.tsx` đã thêm câu cho `Service`/`ServiceGroup`.

## Giá trị binding trong tree (Registry, S0)

- Giá trị là object **phẳng**:
  - `ServiceGrid.source = { source: 'Service' | 'ServiceGroup', groupId?: number | null, sort?: 'SortOrder' | 'PriceAsc' | 'Newest', take?: 1..12 }`
  - `ServiceHighlight.source = { source: 'Service', serviceId?: uuid }`
- Có key lạ (kể cả dạng cũ `filters`) thì Engine trả `PROP_INVALID`, BE trả 422.
- `property-panel.ts` có `allowFilters` của từng prop binding; Inspector đọc từ đây. Bảng nguồn × filter vẫn theo plan §4.
- Khối **mới thả** phải được Inspector đặt sẵn `take: 6`. Thiếu `take` nghĩa là "lấy tất cả".
- `ServiceHighlight01.tsx` hiện chỉ là khung giữ chỗ (skeleton). F4 làm thật.

## Dữ liệu bind (F2, F5)

Công khai lấy từ `GET /api/site/services` (theo Host); canvas/preview của Owner lấy từ `GET /api/shops/{shopId}/services/binding-data`.
Hai endpoint cùng shape `ServiceBindingDataDto { groups, services }`.

- `groups`: chỉ nhóm đang hiện, ở **cả hai** endpoint. Nhóm ẩn vẫn có dịch vụ nằm trong `services`.
- `services`:
  - Bản công khai chỉ có dịch vụ `Active`. Bản Owner có thêm `Draft`, gắn nhãn "Nháp" theo `status`. `Hidden` không bao giờ có.
  - Thứ tự trả về: `sortOrder`, rồi `createdAt`, rồi `id`.
- **Ảnh** có dạng `image: { assetId, altText, derivatives: [{ id, preset, storageKey, width, height }] }`. Cách dùng:
  1. Lấy phần tử `derivatives` có `preset === '800x600,cover'`.
  2. Đưa vào `mediaMap` dưới dạng `id → { storageKey, preset }`.
  3. Gọi `resolveImage(id, '800x600,cover')`.

  Không tự nối URL (#88). Không có phái sinh đúng preset thì coi như không có ảnh.
- **`detailPage: { pageId } | null`**: BE chỉ trả khi trang còn sống. FE còn phải kiểm trang có trong snapshot đang publish; nếu không thì bỏ link.
- Shop bị tạm ngưng: endpoint trả **200 rỗng, không có ETag**. Shop đã đóng: 404 `SITE_NOT_FOUND`.
  Không có ETag thì LRU của `apps/web` không được cache theo ETag.
- Có ETag và 304, `Cache-Control: no-cache`. LRU theo host làm giống `GET /api/site`.

## Màn "Dịch vụ" (F1)

- **Nhóm**:
  - `id` là **số nguyên**, chính là giá trị `binding.groupId`.
  - Xoá nhóm là xoá **cứng**; dịch vụ trong nhóm về "không nhóm" (`groupId = null`).
  - Trước khi xoá, gọi `getServiceGroupUsages`. Có khối đang dùng thì cảnh báo nhưng vẫn cho xoá.
- **Dịch vụ**:
  - Xoá là xoá mềm. Trước khi xoá, gọi `getServiceUsages`, nhận về `BindingUsageDto { pageId, pageTitle, where: 'Draft' | 'Published' }`.
  - Body `createService`/`updateService` **bắt buộc có `status`**. PUT thay toàn bộ field; riêng `slug: null` nghĩa là giữ slug cũ.
  - Giá là **số nguyên VND** (0 – 999 999 999 999). `durationMinutes` từ 1 đến 1440.
  - Chọn ảnh bằng Media Library picker và gửi `imageAssetId` của **bản Library**. Gửi clone sẽ nhận 422.
  - Trang chi tiết: chỉ cho chọn trang `Composable` chưa xoá, lấy từ `listPages`.
- **Reorder**: gửi **đúng mọi** id hiện có. Thiếu hoặc thừa sẽ nhận 422 `SERVICE_ORDER_INVALID` / `SERVICE_GROUP_ORDER_INVALID`.
- **Lỗi**:
  - 422 có `params.errors[] { path, code, message }` để tô đúng field. Các mã: `SERVICE_SLUG_TAKEN`, `SERVICE_GROUP_SLUG_TAKEN`,
    `SERVICE_IMAGE_INVALID`, `SERVICE_GROUP_IMAGE_INVALID`, `SERVICE_GROUP_INVALID`, `SERVICE_DETAIL_PAGE_INVALID`,
    `SERVICE_PRICE_RANGE_INVALID` (`/priceTo`), `SERVICE_DESCRIPTION_TOO_LONG`.
  - `SERVICE_LIMIT_REACHED` (trần 100) và `SERVICE_GROUP_LIMIT_REACHED` (trần 20) có `path` rỗng.
  - Lỗi hình thức trả `422 VALIDATION_ERROR` (dạng `errors` từ điển, không có `params`).
  - 403 `CATALOG_OWNER_REQUIRED`: màn phải bọc `OwnerOnlyGate`.
- Mô tả được làm sạch theo profile `basic` ở BE, tối đa 5 000 ký tự **sau** khi làm sạch.

## Cảnh báo xoá trang (F6)

Gọi `getPageReferences` → `PageReferencesDto { references: [{ kind: 'Service', id, name }] }`. Có tham chiếu thì cảnh báo, vẫn cho xoá.
Sau khi xoá trang, BE tự đặt `detailPageId` của các dịch vụ đó về null. FE cần invalidate query `listServices` và `binding-data`.
