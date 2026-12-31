import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-013 — dải logo thương hiệu/đối tác. Spec: Docs/component-refs/trade-mark.md. Logo dùng preset `inside` (không cắt).
 * `items` cố ý KHÔNG có `maxItems` (người duyệt 2026-12-31): thêm giới hạn về sau là đổi phá vỡ.
 */
export default {
  type: 'LogoStrip',
  category: 'Content',
  label: 'Dải logo',
  description: 'Dùng để trưng logo thương hiệu, đối tác hoặc chứng nhận, mỗi logo có thể gắn liên kết. Không dùng để khoe ảnh không gian hay sản phẩm; hãy dùng Thư viện ảnh.',
  icon: 'GalleryHorizontal',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Dải logo: {{heading}}',
  since: '1.0.0',

  variants: [
    {
      key: 'LogoStrip01',
      label: 'Lưới logo trượt ngang',
      description: 'Dùng khi muốn trưng nhiều logo thương hiệu, đối tác hoặc chứng nhận, mỗi logo bấm vào được, mà không chiếm nhiều chiều cao trang. Không dùng khi là ảnh chụp không gian hay sản phẩm cần xem rõ (chọn Thư viện ảnh).',
      preview: 'logo-strip/ls01.webp',
      usesProps: ['heading', 'intro', 'items', 'rows', 'autoplay', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['items'],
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
    intro: {
      kind: 'richText',
      label: 'Mô tả ngắn',
      profile: 'inline',
      maxLength: 300,
      group: 'Nội dung',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    items: {
      kind: 'list',
      label: 'Danh sách logo',
      itemLabel: 'Logo',
      minItems: 1,
      group: 'Nội dung',
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
      itemProps: {
        image: {
          kind: 'image',
          label: 'Logo',
          preset: '320x96,inside',
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        name: {
          kind: 'text',
          label: 'Tên',
          maxLength: 80,
          multiline: false,
          group: '_',
          order: 2,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        link: {
          kind: 'link',
          label: 'Liên kết',
          allowKinds: ['page', 'systemPage', 'external', 'anchor'],
          group: '_',
          order: 3,
          editableInSystemPage: false,
          since: '1.0.0',
        },
      },
    },
    rows: {
      kind: 'select',
      label: 'Số hàng',
      default: '1',
      options: [
        { value: '1', label: '1 hàng' },
        { value: '2', label: '2 hàng' },
      ],
      group: 'Hiển thị',
      order: 1,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    autoplay: {
      kind: 'boolean',
      label: 'Tự trượt',
      default: false,
      group: 'Hiển thị',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
