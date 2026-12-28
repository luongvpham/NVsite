# WEBSITE-014 — Diff Registry

> Spec: [`square-high-light.md`](../../component-refs/square-high-light.md). Spec đã duyệt 2026-12-29; đã sinh.

## Đề xuất (chưa sinh)

Thêm vào `variants` của [`feature-grid.manifest.ts`](../../../packages/builder-components/registry/feature-grid.manifest.ts):

```ts
{
  key: 'FeatureGrid03',
  label: 'Thẻ ảnh tròn nổi',
  description: 'Dùng khi mỗi điểm có một ảnh hoặc hình vẽ nhỏ, chủ thể nằm giữa, và muốn các thẻ nổi bật với ảnh tròn nhô lên mép trên. Không dùng khi khách cần xem rõ cả bức ảnh (chọn FeatureGrid02).',
  preview: 'featuregrid/fg03.webp',
  usesProps: ['heading', 'intro', 'columns', 'items', 'background', 'paddingY', 'maxWidth'],
  requiresProps: ['items'],
  since: '1.0.0',
}
```

### Vì sao là "chỉ thêm"

- Thêm đúng một biến thể `FeatureGrid03`.
- Không prop mới; không đổi kind, preset, option, giới hạn của prop đã có.
- Không sửa/xoá `usesProps`, `requiresProps` của `FeatureGrid01`, `FeatureGrid02`.
- Không chạm OpenAPI, `contracts/`, `backend/src`.

### Ngoài Registry (ghi để người duyệt thấy)

- `Media`: thêm `ratio="circle"`. `Card`: thêm `elevate` (mặc định tắt).
- Test viết tay phải cập nhật: `tests/gen-registry.test.ts` (variants FeatureGrid), `src/theme-vars.node.test.tsx` (12 → 13).

## Đã sinh (2026-12-29)

`pnpm gen:registry` (kèm `check-additive`) xanh; `pnpm registry:lock` ghi đúng một mục. Khớp đề xuất đã duyệt.

| Type | Diff `registry.lock.json` |
|---|---|
| FeatureGrid | `+ variants.FeatureGrid03 { requiresProps: [items] }` |

Test viết tay đã cập nhật: `tests/gen-registry.test.ts` (thêm key), `src/theme-vars.node.test.tsx` (12 → 13).
