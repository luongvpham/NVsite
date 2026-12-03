import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — các bước theo thứ tự; số thứ tự do component tự đánh, không phải prop. Item thiếu `title` ⇒ site bỏ
 * item (plan §7 R2). Render ở src/steps/ (WEBSITE-009 S1).
 */
export default {
  type: 'Steps',
  category: 'Content',
  label: 'Các bước',
  description: 'Dùng để hướng dẫn khách một quy trình theo thứ tự, ví dụ các bước đặt lịch hay một liệu trình. Các mục không có thứ tự trước sau thì dùng Lưới điểm nổi bật.',
  icon: 'ListOrdered',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Các bước: {{heading}}',
  since: '1.0.0',

  variants: [
    {
      key: 'Steps01',
      label: 'Dọc, đánh số',
      description: 'Dùng khi mỗi bước cần mô tả dài, các bước xếp dọc và được đánh số. Không dùng khi chỉ có vài bước ngắn muốn xem trên một hàng; khi đó chọn Steps02.',
      preview: 'steps/st01.webp',
      usesProps: ['heading', 'intro', 'items', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['items'],
      since: '1.0.0',
    },
    {
      key: 'Steps02',
      label: 'Hàng ngang',
      description: 'Dùng khi có khoảng 3–5 bước ngắn và muốn khách xem chúng trên một hàng ngang. Không dùng khi có nhiều bước hoặc mô tả dài; khi đó chọn Steps01.',
      preview: 'steps/st02.webp',
      usesProps: ['heading', 'intro', 'items', 'background', 'paddingY', 'maxWidth'],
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
      label: 'Danh sách bước',
      itemLabel: 'Bước',
      minItems: 1,
      maxItems: 8,
      group: 'Nội dung',
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
      itemProps: {
        title: {
          kind: 'text',
          label: 'Tên bước',
          maxLength: 80,
          multiline: false,
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        description: {
          kind: 'richText',
          label: 'Mô tả',
          profile: 'inline',
          maxLength: 300,
          group: '_',
          order: 2,
          editableInSystemPage: false,
          since: '1.0.0',
        },
      },
    },
    // WEBSITE-010 (#124) — 3 prop khung chung (background/paddingY/maxWidth), nhóm "Khung". Additive, không vào requiresProps.
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
