import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — dải kêu gọi hành động, một hoặc hai nút. `image` chỉ CtaBand02 dùng; 02 thiếu ảnh thì lùi về nền màu
 * theme. Render ở src/cta-band/ (WEBSITE-009 S1).
 */
export default {
  type: 'CtaBand',
  category: 'Content',
  label: 'Dải kêu gọi hành động',
  description: 'Dùng để chốt một lời kêu gọi như đặt lịch hay gọi điện, thường đặt giữa hoặc cuối trang với một hoặc hai nút. Khối mở đầu trang có ảnh lớn thì dùng Banner đầu trang.',
  icon: 'Megaphone',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Kêu gọi: "{{heading}}"',
  since: '1.0.0',

  variants: [
    {
      key: 'CtaBand01',
      label: 'Nền màu theme',
      description: 'Dùng khi muốn dải kêu gọi nổi bật bằng màu chính của theme, không cần ảnh. Không dùng khi có ảnh đẹp muốn làm nền; khi đó chọn CtaBand02.',
      preview: 'ctaband/cb01.webp',
      usesProps: ['heading', 'text', 'cta', 'cta2', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['heading', 'cta'],
      since: '1.0.0',
    },
    {
      key: 'CtaBand02',
      label: 'Ảnh nền',
      description: 'Dùng khi có ảnh khổ ngang đẹp làm nền cho lời kêu gọi, chữ nằm đè lên ảnh. Không dùng khi chưa có ảnh nền phù hợp; khi đó chọn CtaBand01.',
      preview: 'ctaband/cb02.webp',
      usesProps: ['heading', 'text', 'cta', 'cta2', 'image', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['heading', 'cta'],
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
    text: {
      kind: 'richText',
      label: 'Mô tả ngắn',
      profile: 'inline',
      maxLength: 300,
      group: 'Nội dung',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    cta: {
      kind: 'group',
      label: 'Nút chính',
      group: 'Nội dung',
      order: 3,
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
    cta2: {
      kind: 'group',
      label: 'Nút phụ',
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
    image: {
      kind: 'image',
      label: 'Ảnh nền',
      preset: '1600x600,cover',
      allowFocalPoint: true,
      group: 'Nội dung',
      order: 5,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    // WEBSITE-010 (#124) — 3 prop khung chung (background/paddingY/maxWidth), nhóm "Khung". Additive, không vào requiresProps.
    ...shellProps({ maxWidthDefault: 'full' }),
  },
} satisfies ComponentManifest;
