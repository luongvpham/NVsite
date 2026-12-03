import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — lời chứng thực do shop TỰ NHẬP trong builder. KHÔNG phải `Review`: không đọc dữ liệu đánh giá, không
 * có số sao (CLAUDE.md gốc, bảng từ vựng). `quote` là text thường nhiều dòng, không richText (plan G4). Render ở
 * src/testimonials/ (WEBSITE-009 S1).
 */
export default {
  type: 'Testimonials',
  category: 'Social',
  label: 'Lời chứng thực',
  description: 'Dùng để trích lời khen của khách do shop tự nhập, kèm tên khách, nhằm tạo niềm tin trên website. Không dùng để hiện số sao hay điểm đánh giá vì khối này không lấy đánh giá thật của khách trên vsite.',
  icon: 'Quote',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Lời chứng thực: {{_itemCount}} lời',
  since: '1.0.0',

  variants: [
    {
      key: 'Testimonials01',
      label: 'Lưới thẻ',
      description: 'Dùng khi có nhiều lời chứng thực ngắn, xếp thành lưới thẻ để khách lướt nhanh. Không dùng khi chỉ có một vài lời dài muốn làm nổi bật; khi đó chọn Testimonials02.',
      preview: 'testimonials/t01.webp',
      usesProps: ['heading', 'items', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['items'],
      since: '1.0.0',
    },
    {
      key: 'Testimonials02',
      label: 'Trích dẫn lớn',
      description: 'Dùng khi có ít lời chứng thực nhưng dài và có giá trị, mỗi lời là một trích dẫn lớn xếp dọc. Không dùng khi có nhiều lời ngắn; khi đó chọn Testimonials01.',
      preview: 'testimonials/t02.webp',
      usesProps: ['heading', 'items', 'background', 'paddingY', 'maxWidth'],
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
    items: {
      kind: 'list',
      label: 'Danh sách lời chứng thực',
      itemLabel: 'Lời chứng thực',
      minItems: 1,
      maxItems: 12,
      group: 'Nội dung',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
      itemProps: {
        quote: {
          kind: 'text',
          label: 'Lời trích',
          maxLength: 500,
          multiline: true,
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        name: {
          kind: 'text',
          label: 'Tên khách',
          maxLength: 80,
          multiline: false,
          group: '_',
          order: 2,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        role: {
          kind: 'text',
          label: 'Mô tả khách',
          maxLength: 80,
          multiline: false,
          group: '_',
          order: 3,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        avatar: {
          kind: 'image',
          label: 'Ảnh đại diện',
          preset: '96x96,cover',
          allowFocalPoint: true,
          group: '_',
          order: 4,
          editableInSystemPage: false,
          since: '1.0.0',
        },
      },
    },
    // WEBSITE-010 (#124) — 3 prop khung chung (background/paddingY/maxWidth), nhóm "Khung". Additive, không vào requiresProps.
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
