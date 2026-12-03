import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — hỏi đáp. Faq01 là accordion bằng `<details>`: không JS, isomorphic (#23). Item thiếu `question` ⇒
 * site bỏ item (plan §7 R2). Render ở src/faq/ (WEBSITE-009 S1).
 */
export default {
  type: 'Faq',
  category: 'Content',
  label: 'Hỏi đáp',
  description: 'Dùng để trả lời các thắc mắc thường gặp trước khi khách đặt lịch, như giá, thời gian hay chỗ gửi xe. Nhiều hơn 10 câu thì nên tách thành trang riêng.',
  icon: 'CircleHelp',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Hỏi đáp: {{_itemCount}} câu',
  since: '1.0.0',

  variants: [
    {
      key: 'Faq01',
      label: 'Mở từng câu',
      description: 'Dùng cho danh sách câu hỏi mà khách bấm vào từng câu để mở câu trả lời, giúp trang gọn. Không dùng cho nội dung khách cần đọc liền một mạch; khi đó chọn RichText01.',
      preview: 'faq/f01.webp',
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
      label: 'Danh sách câu hỏi',
      itemLabel: 'Câu hỏi',
      minItems: 1,
      maxItems: 30,
      group: 'Nội dung',
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
      itemProps: {
        question: {
          kind: 'text',
          label: 'Câu hỏi',
          maxLength: 200,
          multiline: false,
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        answer: {
          kind: 'richText',
          label: 'Câu trả lời',
          profile: 'basic',
          maxLength: 2000,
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
