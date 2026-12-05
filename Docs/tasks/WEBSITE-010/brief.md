# WEBSITE-010 — Brief cho session code

> Viết lúc lập plan (2026-12-03). File này **trỏ** tới [`plan.md`](plan.md) và chỉ ghi những điều người code dễ đoán sai.
> Sau Gate 1 (cuối T3), session S0 cập nhật mục "Sau Gate 1".

## Contract

- **OpenAPI không đổi.** Không chạm `backend/src`, `contracts/`, `packages/api-sdk`. Không cần `contract-sync`/`gen:api`.
- **Contract của task là Registry.** 3 prop khung (#124) theo [`data-needs.md`](data-needs.md) §1. Nguồn sự thật duy nhất
  là `packages/builder-components/meta/shell-props.ts` (T3) — Section cũng dùng chính hàm này, không chép bảng prop sang
  chỗ khác.
- Thêm prop/option là additive; `check-additive` chặn mọi thứ khác. Sau T3: `pnpm registry:lock`, commit lock cùng manifest.
- BE đọc thẳng `generated/props-schemas.json` + `tree-rules.json`. Chỉ thêm ca test, không sửa code BE.

## Những điểm dễ sai

| Chỗ | Đúng là |
|---|---|
| `background` trống | **Trong suốt**, ở mọi khối kể cả Section. Không tô `background` như Section cũ |
| `BlockShell` và khối rỗng | Đặt **sau** `if (… && !ctx.editing) return null`. Site không được có vỏ khung rỗng (R1) |
| Padding gốc cũ | Bỏ `px-6`, `py-12`, `max-w-*` ở gốc các khối khi bọc `BlockShell` (plan §2 phát hiện 3) |
| Mốc container query | `@md` = 448px, không phải 768px. Dùng `@xl`/`@3xl`/`@5xl` (plan §12 A7) |
| Màu nền theo prop | Inline `colorVar(key)`. Đừng dựng class `bg-vs-${key}` (Tailwind không quét được chuỗi động) |
| Gộp class | `cx()` = `clsx` thuần; không `tailwind-merge` cho class `vs-*` (R7) |
| Fixtures | `src/fixtures.ts` không export từ `src/index.ts` (không lọt vào bundle `apps/web`) |
| Section02 | Luôn `full`, `usesProps` giữ không có `maxWidth` |
| `DropSlotZone` của editor | Editor chèn vào `children` của khối chứa bằng `cloneElement` ([editor-canvas.tsx:158-167](../../../apps/portal/src/components/website/editor-canvas.tsx#L158-L167)) ⇒ `BlockShell` của Section render `children` nguyên vẹn |
| Hero `eyebrow`/`cta2` order 5/6 | Giữ nguyên (đổi thì vỡ 7 test portal, xem `WEBSITE-009/brief.md`) |

## Điểm dừng bắt buộc

1. **Cuối T3 — Gate 1:** gửi `registry-diff.md`, chờ người "duyệt". Không sang T4.
2. **Cuối T6:** gửi contact sheet Hero + FeatureGrid (sau tối đa 3 vòng chụp → xem → sửa), chờ người duyệt hình (plan §12 A12).

## Môi trường

- **Test portal chập chờn:** `-editor-theme`, `-editor-publish` có thể timeout 5 s khi `pnpm test` chạy song song; chạy riêng
  thì xanh (`WEBSITE-007/review.md` mục 5). Trace gốc nếu chạm tới, đừng tăng timeout để che.
- **Backend:** máy có Docker. `Vsite.Api` đang chạy khoá `bin/` thì dùng
  `dotnet test … --artifacts-path .superpowers/be-artifacts` (thư mục phải nằm trong repo). Đừng tắt tiến trình của người.
- **Playwright:** chưa cài. T5 cài devDep pin version chính xác trong `apps/lab` + `playwright install chromium`.
- **Font theme không được nạp** (plan §2 phát hiện 8): ảnh chụp ra font dự phòng — không phải lỗi của task này.
- Hook `guard-bash.mjs` chặn nhầm cả lệnh **đọc** có đường dẫn `generated/` trong pipeline shell → dùng Grep/Read.

## Đọc trước khi code

`brief.md` → [`plan.md`](plan.md) §2, §6, §7, §9–§10 → [`data-needs.md`](data-needs.md) →
`packages/builder-components/CLAUDE.md` → `packages/builder-renderer/CLAUDE.md`. Không mở `DesignIdeal/0[1-7]*.md`.

## Sau Gate 1

- **Người duyệt Gate 1 ngày 2026-12-03** ([`registry-diff.md`](registry-diff.md)), không đổi gì so với plan: 3 prop khung,
  tập giá trị, nhóm "Khung", `Section02` không `maxWidth` giữ đúng như T3 đã commit (`48ba37c`).
- 3 lưu ý trong `registry-diff.md` được chấp nhận như đã ghi: Section cũ rộng ra đúng nhãn 1024/1280px; Section không
  `background` thành trong suốt; ô `select` khung khi trống vẫn hiện "— chọn —" (người không yêu cầu thêm "Mặc định" ⇒ T4
  giữ phạm vi plan: chỉ thêm "Theo nền trang" cho `color-token`).
- Thêm cho S1: manifest giờ có import chạy thật (`../meta/shell-props`) — test chép `registry/` ra thư mục tạm phải chép cả
  `meta/` (đã sửa ở `gen-registry.test.ts`, `icon-set.test.ts`); `scripts/new-block.ts` (T8) sinh manifest cũng import
  `shellProps` theo cùng đường dẫn.
- Primitive đã có (T2): `BlockShell` nhận `background`/`paddingY`/`maxWidth` dạng `unknown` (tự lọc giá trị lạ), `bleed`,
  `media`/`overlay`, `tone`, `minHeight`; `Media` có `ratio: 'fill'`; type props của primitive `RichText` là
  `RichTextPrimitiveProps`.
