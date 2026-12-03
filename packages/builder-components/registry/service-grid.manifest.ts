import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

export default {
  type: 'ServiceGrid',
  category: 'Service',
  label: 'Lưới dịch vụ',
  description: 'Dùng để trình bày nhiều dịch vụ của shop cùng lúc, kèm ảnh và giá, để khách so sánh và chọn dịch vụ. Chỉ nên làm nổi bật một dịch vụ thì dùng Dịch vụ nổi bật; muốn giới thiệu bằng ảnh thuần thì dùng Thư viện ảnh.',
  icon: 'LayoutGrid',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Lưới dịch vụ: {{heading}}',
  since: '1.0.0',

  variants: [
    {
      key: 'ServiceGrid01',
      label: 'Thẻ có ảnh',
      description: 'Dùng để liệt kê dịch vụ theo thẻ có ảnh, chọn toàn bộ dịch vụ hoặc một nhóm, hiển thị 2–4 cột và có thể ẩn giá. Không dùng khi shop chưa có dịch vụ nào; khối sẽ trống.',
      preview: 'servicegrid/sg01.webp',
      usesProps: ['heading', 'source', 'showPrice', 'columns', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['source'],
      since: '1.0.0',
    },
  ],

  props: {
    heading: {
      kind: 'text',
      label: 'Tiêu đề',
      maxLength: 120,
      multiline: false,
      group: 'Nội dung',
      order: 1,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    source: {
      kind: 'binding',
      label: 'Nguồn dữ liệu',
      sources: ['Service', 'ServiceGroup'],
      allowFilters: ['groupId', 'sort', 'take'],
      imagePresets: { Service: ['800x600,cover'], ServiceGroup: ['800x600,cover'] },
      group: 'Dữ liệu',
      order: 1,
      editableInSystemPage: true,
      since: '1.0.0',
    },
    showPrice: {
      kind: 'boolean',
      label: 'Hiện giá',
      default: true,
      group: 'Hiển thị',
      order: 1,
      editableInSystemPage: true,
      since: '1.0.0',
    },
    columns: {
      kind: 'number',
      label: 'Số cột',
      min: 2,
      max: 4,
      step: 1,
      default: 3,
      group: 'Hiển thị',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    // WEBSITE-010 (#124) — 3 prop khung chung (background/paddingY/maxWidth), nhóm "Khung". Additive, không vào requiresProps.
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
