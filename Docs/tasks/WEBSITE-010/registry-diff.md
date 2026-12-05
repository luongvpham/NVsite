# WEBSITE-010 — Diff Registry (Gate 1)

> Viết cuối T3 (2026-12-03), nhánh `feature/WEBSITE-010`. **Chờ người duyệt** — chưa sang T4.
> Nguồn: `git diff packages/builder-components/registry.lock.json` sau `pnpm registry:lock`, và
> `generated/property-panel.ts` sau `pnpm gen:registry`.

## Tóm tắt

- **Chỉ thêm.** `check-additive` (trong `gen:registry`) xanh; `registry:lock` ghi 38 mục mới, không mục nào bị xoá hay đổi kind.
- **Không** thêm/xoá type, variant; **không** đổi `requiresProps`, `acceptsChildren`, `allowedChildTypes`, `link.allowKinds`,
  `binding.sources`.
- **Không chạm OpenAPI** (`contracts/`, `backend/src`, `packages/api-sdk` không đổi). **BE không đổi code** — BE đọc thẳng
  `generated/props-schemas.json` + `tree-rules.json`; chỉ thêm ca test.
- Nguồn duy nhất của 3 prop: [`meta/shell-props.ts`](../../../packages/builder-components/meta/shell-props.ts). 13 manifest
  (kể cả Section) đều `...shellProps({ maxWidthDefault })`, không có bản chép tay.

## 3 prop khung (#124, data-needs §1)

| Prop | Kind | Giá trị (lock) | Nhãn Inspector | Trống nghĩa là | `default` (tài liệu, không vào lock/codegen) |
|---|---|---|---|---|---|
| `background` | `color` (`allowCustom: false`) | — (key màu theme) | Màu nền | trong suốt | không có |
| `paddingY` | `select` | `none` `sm` `md` `lg` | Khoảng cách trên dưới: Không / Hẹp / Vừa / Rộng | `lg` ở gốc trang, `none` khi lồng | `lg` |
| `maxWidth` | `select` | `md` `lg` `xl` `full` | Bề rộng tối đa: Hẹp 768px / 1024px / 1280px / Tràn viền | mặc định của khối | Hero, CtaBand `full`; còn lại `xl` |

Chung: `group: 'Khung'`, `order` 1–3, `editableInSystemPage: false`, `since: '1.0.0'` (A1, A2).

## Diff `registry.lock.json` theo type

| Type | Thay đổi trong lock |
|---|---|
| CtaBand, Faq, FeatureGrid, Gallery, Hero, ImageText, RichText, ServiceGrid, ServiceHighlight, Stats, Steps, Testimonials (12) | `+ props.background {kind: color}` · `+ props.paddingY {kind: select, options: [none, sm, md, lg]}` · `+ props.maxWidth {kind: select, options: [md, lg, xl, full]}` |
| Section | `props.paddingY.options`: `[sm, lg]` → `[none, sm, md, lg]` (thêm `none`, `md`) · `props.maxWidth.options`: `[lg, xl]` → `[md, lg, xl, full]` (thêm `md`, `full`) · `background` không đổi trong lock |

`git diff --stat`: 257 dòng thêm, 1 dòng xoá — dòng xoá là `"xl"` cuối mảng `maxWidth.options` cũ của Section, do diff căn
dòng (mảng mới vẫn chứa `xl`, đã kiểm bằng mắt).

## Ngoài lock (không phải contract, ghi để người duyệt thấy)

| Chỗ | Thay đổi |
|---|---|
| `usesProps` của 21 variant | Thêm `background`, `paddingY`, `maxWidth` — trừ `Section02` giữ nguyên `[background, paddingY]` (luôn tràn viền) |
| Section | `group` 3 prop: `Hiển thị` → `Khung`; bỏ `default: 'background'` của `background` (trống = trong suốt, Q1); nhãn option `maxWidth` thêm "Hẹp 768px", "Tràn viền" |
| `generated/property-panel.ts` | Mỗi type có 3 field nhóm `Khung` (control `color-token` / `select` / `select`). Inspector dựng fieldset theo thứ tự group xuất hiện lần đầu ⇒ "Khung" luôn là fieldset **cuối** của mọi khối |
| `generated/props-schemas.{ts,json}` | 13 schema nhận 3 prop; `paddingY`/`maxWidth` là enum đóng (giá trị lạ ⇒ `PROP_INVALID`); `background` là chuỗi (như Section cũ — key lạ được lưu nhưng render như trống, R3) |

## Test đã chạy (2026-12-03)

| Lệnh | Kết quả |
|---|---|
| `pnpm gen:registry` (gồm `check-additive`) | xanh; cảnh báo "lock chưa phủ 38 mục" trước `registry:lock`, hết sau đó |
| `pnpm --filter @vsite/builder-components test` | 1010 passed, 2 skipped |
| `pnpm --filter @vsite/builder-components typecheck` / `lint` | xanh |
| `pnpm --filter @vsite/portal test` | 466 passed (Inspector có nhóm mới, không test nào đếm field bị vỡ) |
| `dotnet test backend/tests/ComponentSchemaTests` | 177 passed (thêm 117 ca `ShellProps_ValidateLikeZod`: 13 type × 9 ca) |
| `dotnet test backend/tests/IntegrationTests --filter PageTreeValidatorTests` | 117 passed; `valid-shell-props.json` có trong cả `Fixture_is_validated_as_labelled` và `Valid_fixture_is_idempotent_after_save` |

Test mới: `meta/shell-props.test.ts` (13 manifest có 3 prop giống hệt nhau, so sâu; `usesProps`/`requiresProps`; tập giá
trị khớp bảng của `BlockShell`), `tests/fixtures/tree/valid-shell-props.json` (FE + BE cùng đọc), ca prop khung trong
`tests/schema-equivalence.test.ts` (13 type, Zod ≡ JSON Schema **và** đúng verdict mong đợi).

## Lưu ý cho người duyệt (không chặn, đã theo quyết định đã chốt)

1. **Section cũ sẽ rộng hơn sau T4.** Hiện `Section01` dùng `max-w-4xl` (896px) cho `lg` và `max-w-6xl` (1152px) cho `xl`,
   dù nhãn ghi "1024px"/"1280px". Theo #124 (`lg` = 1024, `xl` = 1280), sau T4 nội dung trong Section đã lưu sẽ rộng thêm
   128px. Nhãn cũ vốn đã ghi 1024/1280 nên đây là sửa cho khớp nhãn, không phải đổi ý nghĩa.
2. **Section không đặt `background` sẽ trong suốt sau T4** (trước đây tô màu `background`). Ở gốc trang nhìn như nhau (nền
   trang cũng là `background`); khác chỉ khi Section nằm trong khối có nền khác (A4).
3. **Ô `select` khi trống** hiện "— chọn —" (Inspector có sẵn), trong khi giá trị thực tế là `lg`/mặc định khối. Plan T4
   chỉ thêm "Theo nền trang" cho `color-token`; nếu muốn ô `select` khung hiện "Mặc định" thì báo để thêm vào T4 (không
   đổi Registry).

Không có câu hỏi mở về contract.
