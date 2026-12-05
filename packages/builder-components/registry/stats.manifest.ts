import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — chỉ số ngắn. `value` là text (vd. "10+", "98%"), không phải number (plan G4). Item thiếu `value` ⇒
 * site bỏ item (plan §7 R2). Render ở src/stats/ (WEBSITE-009 S1).
 */
export default {
  type: 'Stats',
  category: 'Content',
  label: 'Chỉ số',
  description: 'Dùng để nêu vài con số ấn tượng của shop như số năm kinh nghiệm hay số khách đã phục vụ. Con số cần giải thích dài thì dùng Lưới điểm nổi bật.',
  icon: 'TrendingUp',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Chỉ số: {{_itemCount}} con số',
  since: '1.0.0',

  variants: [
    {
      key: 'Stats01',
      label: 'Hàng chỉ số',
      description: 'Dùng để hiện 2–6 con số ngắn kèm nhãn trên một hàng, ví dụ “10+ năm kinh nghiệm”. Không dùng cho nội dung không phải con số; khi đó chọn FeatureGrid01.',
      preview: 'stats/s01.webp',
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
      label: 'Danh sách chỉ số',
      itemLabel: 'Chỉ số',
      minItems: 1,
      maxItems: 6,
      group: 'Nội dung',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
      itemProps: {
        value: {
          kind: 'text',
          label: 'Con số',
          maxLength: 20,
          multiline: false,
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        label: {
          kind: 'text',
          label: 'Nhãn',
          maxLength: 60,
          multiline: false,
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
