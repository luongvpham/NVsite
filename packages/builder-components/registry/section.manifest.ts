import type { ComponentManifest } from '../meta/manifest-schema';

export default {
  type: 'Section',
  category: 'Layout',
  label: 'Khối chứa',
  description: 'Dùng để gom nhiều khối con lại thành một vùng có màu nền và khoảng cách riêng, giúp tách các phần của trang. Không dùng làm khối nội dung; bản thân nó không hiển thị gì nếu không có khối con.',
  icon: 'Square',
  acceptsChildren: true,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Khối chứa {{_childCount}} thành phần',
  since: '1.0.0',

  variants: [
    {
      key: 'Section01',
      label: 'Một cột, giới hạn bề rộng',
      description: 'Dùng cho phần lớn nội dung trang: nội dung nằm giữa, giới hạn bề rộng cho dễ đọc. Không dùng khi cần ảnh hoặc nền kéo tràn hết màn hình; khi đó chọn Section02.',
      preview: 'section/s01.webp',
      usesProps: ['background', 'paddingY', 'maxWidth'],
      requiresProps: [],
      since: '1.0.0',
    },
    {
      key: 'Section02',
      label: 'Tràn viền',
      description: 'Dùng khi muốn nền hoặc khối con kéo tràn sát hai mép màn hình, ví dụ dải màu hay ảnh rộng. Không dùng cho đoạn chữ dài vì sẽ khó đọc; khi đó chọn Section01.',
      preview: 'section/s02.webp',
      usesProps: ['background', 'paddingY'],
      requiresProps: [],
      since: '1.0.0',
    },
  ],

  props: {
    background: {
      kind: 'color',
      label: 'Màu nền',
      allowCustom: false,
      default: 'background',
      group: 'Hiển thị',
      order: 1,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    paddingY: {
      kind: 'select',
      label: 'Khoảng cách trên dưới',
      default: 'lg',
      options: [
        { value: 'sm', label: 'Hẹp' },
        { value: 'lg', label: 'Rộng' },
      ],
      group: 'Hiển thị',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    maxWidth: {
      kind: 'select',
      label: 'Bề rộng tối đa',
      default: 'xl',
      options: [
        { value: 'lg', label: '1024px' },
        { value: 'xl', label: '1280px' },
      ],
      group: 'Hiển thị',
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
    },
  },
} satisfies ComponentManifest;
