# CATALOG-001 — Review (S2, FE)

Reviewer: `change-reviewer` (opus), độc lập, chỉ đọc. Ngày 2026-12-02. Phạm vi: diff FE chưa commit trên `feature/CATALOG-001`.
Reviewer tự chạy lại test: `builder-components` 621/621, `apps/web` 282/282, Portal (3 file liên quan) 26/26 — xanh.

## Kết quả và xử lý

| # | Mức | Phát hiện | Xử lý |
|---|---|---|---|
| C1 | Chặn | `ServiceHighlight` có `source` nhưng thiếu `serviceId` ⇒ resolver rơi về nhánh Grid, hiện dịch vụ đầu tiên và `pruneBindingData` đưa **mọi** dịch vụ Active vào HTML (vỡ R14, sai plan §4 "thiếu ⇒ rỗng"). Xảy ra thật khi Owner chọn lại "— chọn dịch vụ —" | **Đã sửa.** `ServiceHighlight01` coi thiếu `serviceId` là rỗng; `pruneBindingData` bỏ qua Highlight thiếu `serviceId`. Test mới ở `resolve-binding.test.ts` và `service-blocks.test.tsx` |
| C2 | Chặn | Banner `06`, `00-INDEX` §2, `DECISIONS` #119–#121 còn ghi "FE chưa code" | **Đã sửa** (cùng `00-INDEX` §3 dòng 9 và `step.md` §9). #119–#121 ✅ kèm test giữ |
| C3 | Chặn | Plan §11 còn mục bỏ ngỏ | Tài liệu xong; còn **"Integration tắt MSW"**: chưa chạy bộ test riêng với MSW tắt — thay bằng nghiệm thu tay F7 với BE thật (xem W3) |
| W1 | Nên sửa | F-A5 sai tiền đề: BE đã có hằng số độ dài, FE lệch (mô tả ngắn 300≠500, ghi chú giá 120≠200, tên nhóm 200≠120, mô tả nhóm 300≠500) | **Đã sửa** theo `Service.cs`/`ShopServiceGroup.cs`; test ghim biên. Gốc: `catalog.v1.json` không xuất `maxLength` ⇒ Zod sinh từ contract không giữ được |
| W2 | Nên sửa | Ô F3 "publish không còn bị chặn thiếu `source`" tick `[x]` mà không có test chạm publish | **Chưa làm** — chỉ chứng minh được bằng test BE `requiresProps` hoặc nghiệm thu publish; ghi nhận, không tick thêm |
| W3 | Nên sửa | F7 tick đủ nhưng mục 1, 3 và view-source không có ghi nhận riêng; §13 đòi "4/4 ĐẠT" | Đã ghi rõ trong `plan.md` F7 là người chốt "đã nhiệm thu đủ". Nên chạy lại view-source một lần sau sửa C1 |
| W4 | Nên sửa | Danh sách loại khối dịch vụ viết ở hai nơi (loader và resolver) | **Đã sửa**: `SERVICE_BINDING_BLOCK_TYPES` export từ package, loader dùng chung |
| W5 | Nên sửa | Nợ `registry.lock.json` chưa bảo vệ `allowFilters` không có chỗ theo dõi ngoài changelog | Ghi ở mục "Nợ còn lại" dưới đây |
| W6 | Nên sửa | `expect(pruned.services.length).toBeLessThan(data.services.length + 1)` luôn đúng | **Đã sửa**: khẳng định đúng tập id `['a','b','c']` (d không được lọt) |
| W7 | Nên sửa | Thiếu test hydrate qua `SiteView` có dữ liệu dịch vụ | **Chưa làm** — hiện phủ ở mức component và snapshot `builder-renderer`; nợ test |

Nit chưa xử lý: `bindingMediaMap` không `useMemo` (`context.tsx`); `shopId: ''` giả trong lời gọi resolver; `toLocaleString('vi-VN')` trong `catalog-validation.ts` thay vì `formatVnd`; `DesignIdeal/note.txt` là ghi chú cá nhân, **không đưa vào commit**; ở canvas Portal link chi tiết luôn bị bỏ (`defaultResolveUrl` trả `#`) — hợp lệ nhưng khác preview.

Reviewer đã kiểm và không thấy vấn đề: cô lập tenant theo Host/LRU/ETag (ETag là SHA-256 payload nên 304 chỉ khi y hệt), Draft/Hidden không ra site công khai, body form không có `ShopId`, `OwnerOnlyGate`, khớp contract, bảng nguồn × filter, R11/R12, isomorphic (#23), ranh giới package, ảnh qua `ctx.resolveImage` (#88).

Reviewer **không** kiểm: `pnpm build`/lint/typecheck toàn monorepo (đã tự chạy lại sau sửa: typecheck và lint toàn repo xanh), bundle thật của `apps/web`, chạy app với BE thật, `requiresProps` lúc publish.

## Nợ còn lại
- `registry.lock.json` chưa bảo vệ `allowFilters` (người chấp nhận 2026-12-01) — làm trước khi manifest có binding được sửa lần đầu.
- Test hydrate qua `SiteView` với dữ liệu dịch vụ thật (W7).
- Test/nghiệm thu publish không bị chặn vì thiếu `source` (W2).
- Contract `catalog.v1` nên xuất `maxLength` để FE khỏi viết tay hằng số (đề xuất cho BE).
- Làm đẹp UI khối dịch vụ và màn Dịch vụ — task riêng.
- Chạy `DOCKER-TEST-DEBT.md`: session FE-only, không đụng test Testcontainers.

## Ma sát quy trình
- Brief không nêu giới hạn độ dài trường và contract thiếu `maxLength` ⇒ FE tự đoán (F-A5) và đoán sai dù BE đã có hằng số. Nên để BE xuất `maxLength` vào OpenAPI, hoặc brief có bảng giới hạn.
- Bảng nguồn × filter có ca "Highlight thiếu `serviceId`" nhưng brief/registry để `serviceId?` tuỳ chọn; hai nguồn nói khác nhau và không test chung nào giữ ca này.
- Ô checklist plan tick `[x]` không trỏ tới test hay ngày nghiệm thu ⇒ người review phải tự dò (F3, F7).
- Trạng thái "FE chưa code" nằm ở ba chỗ (banner `06`, `00-INDEX`, `DECISIONS`); `check:docs` không bắt nội dung Stale lỗi thời.
- Lỗi "Đã có lỗi xảy ra" khi test tay hoá ra là thiếu `ROOT_DOMAIN` trong `apps/web/.env`; error boundary nuốt mất nguyên nhân thật nên mất một vòng hỏi lại log.
