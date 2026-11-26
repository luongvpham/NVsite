# CATALOG-001 (Bước 9) — nhu cầu dữ liệu

> Viết từ góc nhìn bên dùng: màn "Dịch vụ" của Portal, editor/preview Portal, và `apps/web`. Không viết
> contract ở đây — tên endpoint/field là đề xuất, chốt ở Gate 1. Spec: `DesignIdeal/06-service-design.md`
> §4–§7. Quyết định nền: #38, #40, #73, #92, #108, #109, và các số mới ở `plan.md` §4.

## Portal — màn "Dịch vụ" (Owner-only, `/api/shops/{shopId}/…`, contract mới `catalog.v1`)

**Nhóm** — danh sách toàn bộ nhóm của shop (2–5 điển hình, không phân trang), mỗi nhóm:

- `id` (int — xuất hiện trong `binding.groupId`), `name` (≤ 120), `slug` (≤ 140, duy nhất trong shop),
  `description` (≤ 500, null được), `image` (null hoặc `{ assetId, … }` đủ để Portal hiện thumbnail),
  `sortOrder`, `isVisible`, `serviceCount` (để cảnh báo khi xoá nhóm còn dịch vụ).
- Tạo / sửa / xoá / sắp xếp lại. Xoá nhóm ⇒ dịch vụ trong nhóm về "không nhóm" (`GroupId` NULL), không xoá dịch vụ.
- **Xoá nhóm** — trước khi xoá, Portal cần biết các khối có `binding.groupId` trỏ tới nhóm (cùng shape
  `{ pageId, pageTitle, where }` như xoá dịch vụ). Có ⇒ cảnh báo, vẫn cho xoá; khối đó sẽ rỗng và ẩn trên site.

**Dịch vụ** — danh sách toàn bộ dịch vụ của shop (≤ giới hạn ở câu hỏi #4, không phân trang), mỗi dịch vụ:

- `id` (uuid), `groupId` (null được), `name` (≤ 200), `slug` (≤ 220, duy nhất trong shop),
  `shortDescription` (≤ 500, null), `description` (HTML đã sanitize profile `basic`, ≤ 5 000 ký tự sau sanitize, null),
  `priceFrom` / `priceTo` (số, null — giá hoàn toàn tuỳ chọn), `priceNote` (≤ 200, null),
  `durationMinutes` (null), `image` (như nhóm), `detailPageId` (null; chỉ trang `Composable` của shop),
  `status` (`Draft` · `Active` · `Hidden`, string — #19, enum riêng #40), `isFeatured`, `sortOrder`,
  `updatedAt`.
- Tạo / sửa / xoá / sắp xếp lại. Sửa đồng thời: last-write-wins (câu #6).
- **Xoá** — trước khi xoá, Portal cần biết chỗ đang dùng: danh sách `{ pageId, pageTitle, where: "draft" | "published" }`
  của các khối có `binding.serviceId` trỏ tới dịch vụ này. Có ⇒ hộp thoại cảnh báo, vẫn cho xoá (xoá mềm).
- Lỗi 422 theo field (`params.errors[]` `{ path, code, message }` như các module khác): slug trùng,
  `priceFrom > priceTo`, trang chi tiết không hợp lệ (không phải `Composable` / không thuộc shop / đã xoá),
  ảnh không thuộc shop, nhóm không thuộc shop, vượt giới hạn.

**Chọn ảnh:** dùng Media Library picker đã có; gửi `imageAssetId` (bản Library). BE đảm bảo bộ phái sinh
preset của `Service`/`ServiceGroup` (`800x600,cover`, #73/#86).

**Chọn trang chi tiết:** dùng `GET …/website/pages` **đã có** (lọc `Composable`, chưa xoá) — không cần field mới.

## Portal — màn trang (khu website)

- **Xoá trang**: trước khi xoá, Portal cần biết "N dịch vụ đang trỏ tới trang này" (tên dịch vụ). Có ⇒
  cảnh báo, vẫn cho xoá; `DetailPageId` của các dịch vụ đó về NULL.

## Editor — Inspector + canvas + preview

- **Inspector `binding`** (ServiceGrid): chọn `source` (`Service` | `ServiceGroup`), `groupId` (danh sách
  nhóm), `sort`, `take`. (ServiceHighlight): chọn **một** dịch vụ (`serviceId`). Cần danh sách nhóm +
  dịch vụ — dùng chính dữ liệu bind dưới đây.
- **Dữ liệu bind cho canvas/preview** (Owner, có token): cùng shape với bản công khai, nhưng gồm cả
  dịch vụ `Draft` (có `status` để gắn nhãn "Nháp"). `Hidden` không có.
- Khối không có dữ liệu ⇒ khung gợi ý ("Chưa có dịch vụ — thêm ở mục Dịch vụ" / "Dịch vụ đã bị xoá hoặc đang ẩn").

## `apps/web` — Shop Site (công khai, theo Host, #108)

Một endpoint công khai riêng (không gộp vào `GET /api/site` — #109), gọi **song song** với `GET /api/site`
mỗi lần SSR, trả **toàn bộ** dữ liệu bind sống của shop:

- `groups[]`: chỉ nhóm `isVisible`. Field: `id`, `name`, `slug`, `description`, `image` (đủ để
  `resolveImage` dựng URL phái sinh `800x600,cover` — `storageKey`), `sortOrder`.
- `services[]`: chỉ `Active`. Field: `id`, `groupId`, `name`, `slug`, `shortDescription`, `description`
  (HTML sạch), `priceFrom`, `priceTo`, `priceNote`, `durationMinutes`, `image`, `isFeatured`, `sortOrder`,
  `createdAt`, `detailPage` (null hoặc đủ để `resolveUrl` dựng link — `pageId`; trang không còn trong
  snapshot đang publish ⇒ FE bỏ link).
- Dịch vụ thuộc nhóm đang ẩn: **vẫn** trả (nhóm ẩn chỉ ẩn khỏi nguồn `ServiceGroup`) — câu #3, #121.
- Cache: Redis TTL 60 giây (người chốt), xoá **sau commit** khi Owner sửa nhóm/dịch vụ hoặc xoá trang chi
  tiết. `ETag` + `If-None-Match` ⇒ 304; `apps/web` giữ LRU theo host như `GET /api/site`. Shop
  `Suspended`/`Closed` ⇒ cùng hành vi `GET /api/site`, kiểm trước cache.
- **HTML chỉ mang item được dùng:** loader `apps/web` resolve ở server theo các khối của trang hiện tại và
  chỉ đưa item được dùng vào loader data — trang không có khối dịch vụ không mang dữ liệu dịch vụ.
- Không bao giờ có `Review` (#65).

**Resolver FE** (một hàm, dùng chung SSR + preview): vào `binding` của khối + dữ liệu trên + `{ shopId, locale }`
(#98) ⇒ danh sách item đã lọc `groupId`, sắp `sort`, cắt `take`; hoặc một dịch vụ theo `serviceId`; rỗng ⇒ khối không render.
Nghĩa từng filter, bảng nguồn × filter và luật sắp xếp khi giá rỗng: `plan.md` §4 (chốt sau review plan).

---

## Câu hỏi mở — ĐÃ CHỐT (2026-11-26, người duyệt cả 8 theo đề xuất)

| # | Câu hỏi | Chốt | Lý do |
|---|---|---|---|
| 1 | Giá trị `sort` | `SortOrder` (thủ công, mặc định) · `PriceAsc` · `Newest` | Đủ cho 2–15 dịch vụ; thêm sau là additive |
| 2 | `take` | 1–12. **Vắng mặt trong tree = tất cả** (≤ 100). Khối mới thả được Inspector đặt sẵn `take: 6` (giá trị lưu trong tree) — làm rõ sau review plan 2026-11-26 | 06 §7: lưới 4–12 dịch vụ |
| 3 | Nhóm ẩn thì dịch vụ của nhóm? | Vẫn hiện ở nguồn `Service`; chỉ nhóm biến mất khỏi nguồn `ServiceGroup` và khỏi bộ lọc | Ẩn nhóm ≠ ẩn dịch vụ; muốn ẩn dịch vụ thì đặt `Hidden` |
| 4 | Giới hạn mỗi shop (06 §10 #1) | ≤ 100 dịch vụ, ≤ 20 nhóm, hằng số ở BE | Chưa có gói cước; trần để endpoint "tải hết" an toàn |
| 5 | `ViewCount` (06 §5) | **Không** thêm cột trong task này | Đếm view = ghi DB trên đường đọc công khai; để Analytics |
| 6 | Sửa dịch vụ đồng thời (hai tab) | Last-write-wins, không `version` | Form nhỏ, một người sửa; giống `Theme` (G7) |
| 7 | Slug | Tự sinh từ tên (bỏ dấu), sửa được; chưa dùng cho URL nào | Cột có sẵn trong 06; route theo slug chưa có (#54) |
| 8 | Hiển thị giá | FE: `từ X đ` / `X – Y đ` / chỉ `priceNote` / không gì cả; định dạng `vi-VN` | Giá hoàn toàn tuỳ chọn (06 §5) |
