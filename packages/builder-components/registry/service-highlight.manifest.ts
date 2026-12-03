import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * CATALOG-001 R2 — khối làm nổi bật MỘT dịch vụ, bind qua `binding.serviceId` (plan §4, bảng nguồn × filter).
 * Thiếu `serviceId` hoặc dịch vụ đã xoá/ẩn ⇒ khối rỗng: site công khai không render, editor hiện khung gợi ý (#121).
 */
export default {
  type: 'ServiceHighlight',
  category: 'Service',
  label: 'Dịch vụ nổi bật',
  description: 'Dùng để giới thiệu riêng một dịch vụ chủ lực, ví dụ gói được đặt nhiều nhất, với ảnh, giá và mô tả đầy đủ. Muốn trình bày nhiều dịch vụ cùng lúc thì dùng Lưới dịch vụ.',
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
      description: 'Dùng khi muốn khách chú ý tới một dịch vụ duy nhất, ảnh nằm cạnh phần chữ. Không dùng khi cần liệt kê nhiều dịch vụ; khi đó chọn Lưới dịch vụ.',
      preview: 'servicehighlight/sh01.webp',
      usesProps: ['source', 'background', 'paddingY', 'maxWidth'],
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
    // WEBSITE-010 (#124) — 3 prop khung chung (background/paddingY/maxWidth), nhóm "Khung". Additive, không vào requiresProps.
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
