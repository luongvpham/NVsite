import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — chia đôi ảnh–chữ. Một preset `1200x1200,inside` cho cả hai variant: ImageText02 phủ kín nửa khối
 * bằng CSS `object-fit: cover`, không thêm preset (plan G3). Render ở src/image-text/ (WEBSITE-009 S1).
 */
export default {
  type: 'ImageText',
  category: 'Content',
  label: 'Ảnh và chữ',
  description: 'Dùng để kể một nội dung kèm một ảnh minh hoạ đặt cạnh nhau, ví dụ câu chuyện của shop hay giới thiệu không gian. Chỉ có chữ thì dùng Đoạn văn bản; cần nhiều ảnh thì dùng Thư viện ảnh.',
  icon: 'Columns2',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Ảnh và chữ: {{heading}}',
  since: '1.0.0',

  variants: [
    {
      key: 'ImageText01',
      label: 'Ảnh trong khung',
      description: 'Dùng khi muốn giữ nguyên tỉ lệ ảnh, ảnh nằm gọn trong khung bên cạnh đoạn chữ. Không dùng khi muốn ảnh phủ kín một nửa khối; khi đó chọn ImageText02.',
      preview: 'imagetext/it01.webp',
      usesProps: ['heading', 'body', 'image', 'imagePosition', 'cta', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['image', 'body'],
      since: '1.0.0',
    },
    {
      key: 'ImageText02',
      label: 'Ảnh tràn nửa khối',
      description: 'Dùng khi muốn ảnh phủ kín một nửa khối để tạo cảm giác rộng, mép ảnh có thể bị cắt bớt cho đầy khung. Không dùng khi ảnh có chữ hoặc chi tiết quan trọng sát mép; khi đó chọn ImageText01.',
      preview: 'imagetext/it02.webp',
      usesProps: ['heading', 'body', 'image', 'imagePosition', 'cta', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['image', 'body'],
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
    body: {
      kind: 'richText',
      label: 'Nội dung',
      profile: 'basic',
      maxLength: 2000,
      group: 'Nội dung',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    image: {
      kind: 'image',
      label: 'Ảnh',
      preset: '1200x1200,inside',
      allowFocalPoint: true,
      group: 'Nội dung',
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    cta: {
      kind: 'group',
      label: 'Nút hành động',
      group: 'Nội dung',
      order: 4,
      editableInSystemPage: false,
      since: '1.0.0',
      props: {
        label: {
          kind: 'text',
          label: 'Chữ trên nút',
          maxLength: 40,
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        target: {
          kind: 'link',
          label: 'Liên kết tới',
          allowKinds: ['page', 'systemPage', 'external', 'anchor'],
          group: '_',
          order: 2,
          editableInSystemPage: false,
          since: '1.0.0',
        },
      },
    },
    imagePosition: {
      kind: 'select',
      label: 'Vị trí ảnh',
      default: 'left',
      options: [
        { value: 'left', label: 'Trái' },
        { value: 'right', label: 'Phải' },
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
