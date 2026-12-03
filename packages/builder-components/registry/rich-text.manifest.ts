import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

export default {
  type: 'RichText',
  category: 'Content',
  label: 'Đoạn văn bản',
  description: 'Dùng cho phần giới thiệu, câu chuyện thương hiệu hoặc chính sách cần nhiều chữ, có tiêu đề nhỏ, danh sách và liên kết. Không dùng để làm tiêu đề lớn đầu trang hay dàn trang nhiều cột; hãy dùng Banner đầu trang hoặc Khối chứa.',
  icon: 'Type',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable', 'System'],
  maxPerPage: null,
  aiSummary: 'Văn bản: "{{_excerpt}}"',
  since: '1.0.0',

  variants: [
    {
      key: 'RichText01',
      label: 'Một cột',
      description: 'Dùng cho đoạn văn bản dài đọc theo một cột, căn trái hoặc đều hai bên. Không dùng cho nội dung ngắn cần ảnh minh hoạ hay nút bấm; khi đó chọn ImageText01.',
      preview: 'richtext/r01.webp',
      usesProps: ['content', 'align', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['content'],
      since: '1.0.0',
    },
  ],

  props: {
    content: {
      kind: 'richText',
      label: 'Nội dung',
      profile: 'basic',
      maxLength: 5000,
      group: 'Nội dung',
      order: 1,
      editableInSystemPage: true,
      since: '1.0.0',
    },
    align: {
      kind: 'select',
      label: 'Căn lề',
      default: 'left',
      options: [
        { value: 'left', label: 'Trái' },
        { value: 'justify', label: 'Đều hai bên' },
      ],
      group: 'Hiển thị',
      order: 1,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    // WEBSITE-010 (#124) — 3 prop khung chung (background/paddingY/maxWidth), nhóm "Khung". Additive, không vào requiresProps.
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
