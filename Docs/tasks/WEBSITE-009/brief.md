# WEBSITE-009 — FE brief (Bước C1: thư viện component đợt 2, phần 1)

> Session S0 (Registry) viết file này sau khi người duyệt cổng Registry (2026-12-03). Việc FE làm theo
> [`plan.md`](plan.md) §10 (F1–F9). File này **trỏ** tới Registry và chỉ ghi những gì S0 đã làm khác hoặc cụ thể hơn
> plan. Chi tiết S0: [`changelog.md`](changelog.md).

## Contract

- **OpenAPI không đổi.** S0 không chạm `backend/src`, `contracts/` hay `packages/api-sdk`. Không có Gate 1, không cần
  `contract-sync` hay `gen:api`.
- **Registry đã duyệt** (`registry.lock.json` ở `e7bbf62`). Đây là contract của S1. Thấy manifest sai hoặc thiếu thì **dừng
  và báo**. Chỉ được thêm, không đổi prop đã có (#43); `check-additive` chặn.
- **Nguồn sự thật là các manifest** `packages/builder-components/registry/{feature-grid,image-text,steps,cta-band,testimonials,stats,faq,hero}.manifest.ts`.
  Kiểu props sinh ở `generated/component-types.ts` (`FeatureGridProps`…) sau `pnpm gen:registry`. Đừng chép bảng
  props sang chỗ khác.

## Registry: những điểm cụ thể hơn plan

| Chỗ | Giá trị đã chốt | Hệ quả cho S1 |
|---|---|---|
| `FeatureGrid.columns` | `select` giá trị **chuỗi** `'2' \| '3' \| '4'`, mặc định `'3'` | Component đổi sang số khi dựng class lưới. Không đổi kind |
| `ImageText.imagePosition` | `select` `'left' \| 'right'`, mặc định `'left'` | |
| `Testimonials.items[].quote` | `text`, `multiline: true`, 500 ký tự | Render như văn bản thường (G4), giữ xuống dòng |
| `itemLabel` của list | FeatureGrid "Thẻ" · Steps "Bước" · Testimonials "Lời chứng thực" · Stats "Chỉ số" · Faq "Câu hỏi" | F5: nút "+ Thêm {itemLabel}" |
| `FeatureGrid.items[].icon` | `kind: "icon"`, enum từ `config/icon-set.json` (39 tên, PascalCase, đúng tên export của `lucide-react`) | F1 `src/shared/icon.tsx` import **riêng từng icon trong bộ**, không `import *`. Tên lạ thì trả `null` (R4) |
| `lucide-react` | `1.86.0` (version chính xác) trong `builder-components` | Đã cài |
| Hero `eyebrow` / `cta2` | `order` 5 / 6, nằm cuối Inspector | Đặt `eyebrow` lên `order` 0 thì vỡ 7 test portal, vốn coi ô text đầu tiên là tiêu đề. Muốn đổi thì sửa luôn các test đó ở F4 |
| `CtaBand.requiresProps` | `['heading', 'cta']` | `cta` là group nên `cta: {}` vẫn publish được. **F2 ẩn nút không có `label`** (cả `cta` và `cta2`) |
| Faq | `maxItems` 30; mô tả nói "nhiều hơn 10 câu thì nên tách trang" | Người giữ nguyên ở cổng. Không chặn ở UI |
| `variant.description` | Bắt buộc; nằm ở manifest và ở `generated/ai-tool-schema.json` → `variantDescriptions[variantKey]` | F6: palette đọc `variant.description` từ manifest, không đọc ai-tool-schema |

## Stub cần thay ở F1–F3

- 12 file `src/{feature-grid,image-text,steps,cta-band,testimonials,stats,faq}/*.tsx` hiện chỉ gọi khung chung
  `src/block-stub.tsx`.
- Stub luôn vẽ ít nhất một ô, **kể cả trên site**. Hành vi đúng là R1 ở plan §7: site không render gì (`null`), chỉ
  editor (`ctx.editing`) mới hiện khung gợi ý.
- **Khi thay xong stub cuối cùng thì xoá `src/block-stub.tsx`.**
- Ca props rỗng `{}` trong `theme-vars.node.test.tsx` (S0 thêm) đang kiểm "có render". Khi component thật trả `null`
  trên site, đổi ca đó cho khớp R1, đừng giữ hành vi stub.

## Test, fixture có sẵn từ S0

- `tests/fixtures/tree/valid-c1-blocks.json`: 13 node, gồm 12 variant mới và một Hero01 có `eyebrow` + `cta2`. FE chạy
  qua `fixtures-tree.test.ts`, BE qua `PageTreeValidatorTests`.
  - Dùng lại fixture này cho snapshot SSR↔CSR (`builder-renderer/tests/helpers/site-app.tsx`).
- `CASES` ở `src/theme-vars.node.test.tsx` đã có đủ 21 variant.
- Ca icon đã có ở cả hai phía: `schema-equivalence.test.ts` (`NotARealIcon` bị từ chối, `Sparkles` được nhận) và
  `PropsSchemaEquivalenceTests.cs`.

## Môi trường

- **Test portal chập chờn:** `-editor-theme` và `-editor-publish` timeout 5 s khi `pnpm test` chạy song song. Chạy
  riêng thì mất khoảng 2,5 s và xanh. Lỗi cùng loại đã ghi ở `WEBSITE-007/review.md` mục 5.
  - F5 và F6 chạm editor, nên **trace gốc và sửa** (memory: sửa gốc, đừng chỉ ghi). Đừng tăng timeout để che.
  - Nếu gốc nằm ngoài phạm vi thì ghi changelog và báo người.
- **Backend:** máy có Docker. Nếu `Vsite.Api` còn chạy và khoá `bin/`, chạy
  `dotnet test backend/vsite.sln --artifacts-path .superpowers/be-artifacts`. Thư mục artifacts **phải nằm trong
  repo**, vì test tìm repo root theo `pnpm-workspace.yaml`. Đừng tắt tiến trình của người.
- F9 nghiệm thu tay cần app thật (Portal + web + API) và người cùng xem.

## Đọc trước khi code

`brief.md` (file này) → [`plan.md`](plan.md) §2, §6, §7, §10 → `packages/builder-components/CLAUDE.md` →
`packages/builder-renderer/CLAUDE.md` → `apps/portal/CLAUDE.md`. Không mở `DesignIdeal/0[1-7]*.md`.
