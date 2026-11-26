import type { ComponentManifest } from '../meta/manifest-schema';

/**
 * CATALOG-001 R2 — khối làm nổi bật MỘT dịch vụ, bind qua `binding.serviceId` (plan §4, bảng nguồn × filter).
 * Thiếu `serviceId` hoặc dịch vụ đã xoá/ẩn ⇒ khối rỗng: site công khai không render, editor hiện khung gợi ý (#121).
 */
export default {
  type: 'ServiceHighlight',
  category: 'Service',
  label: 'Dịch vụ nổi bật',
  description: 'Làm nổi bật một dịch vụ của shop: ảnh, tên, giá và mô tả.',
  icon: 'Star',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Dịch vụ nổi bật',
  since: '1.0.0',

  variants: [
    {
      key: 'ServiceHighlight01',
      label: 'Ảnh bên cạnh nội dung',
      preview: 'servicehighlight/sh01.webp',
      usesProps: ['source'],
      requiresProps: ['source'],
      since: '1.0.0',
    },
  ],

  props: {
    source: {
      kind: 'binding',
      label: 'Dịch vụ',
      sources: ['Service'],
      allowFilters: ['serviceId'],
      imagePresets: { Service: ['800x600,cover'] },
      group: 'Dữ liệu',
      order: 1,
      editableInSystemPage: true,
      since: '1.0.0',
    },
  },
} satisfies ComponentManifest;
