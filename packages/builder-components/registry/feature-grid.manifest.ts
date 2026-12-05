import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

/**
 * WEBSITE-009 R3 — lưới thẻ điểm nổi bật. FeatureGrid01 hiện `icon` của item (bộ đóng #123), FeatureGrid02 hiện
 * `image`; dữ liệu item giữ nguyên khi đổi variant (plan §7 R5). Item thiếu `title` ⇒ site bỏ item, còn 0 item ⇒ không
 * render khối (plan §7 R1–R2). Render ở src/feature-grid/ (WEBSITE-009 S1).
 */
export default {
  type: 'FeatureGrid',
  category: 'Content',
  label: 'Lưới điểm nổi bật',
  description: 'Dùng để nêu các điểm mạnh hoặc lý do nên chọn shop, mỗi điểm một thẻ ngắn gồm tiêu đề và mô tả. Không dùng để liệt kê dịch vụ kèm giá; khi đó dùng Lưới dịch vụ.',
  icon: 'LayoutDashboard',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: 'Lưới điểm nổi bật: {{heading}}',
  since: '1.0.0',

  variants: [
    {
      key: 'FeatureGrid01',
      label: 'Thẻ có biểu tượng',
      description: 'Dùng khi mỗi điểm chỉ cần một biểu tượng minh hoạ, ví dụ “Thảo dược tự nhiên” hay “Dụng cụ vô trùng”. Không dùng khi có ảnh thật cho từng thẻ; khi đó chọn FeatureGrid02.',
      preview: 'featuregrid/fg01.webp',
      usesProps: ['heading', 'intro', 'columns', 'items', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['items'],
      since: '1.0.0',
    },
    {
      key: 'FeatureGrid02',
      label: 'Thẻ có ảnh',
      description: 'Dùng khi có ảnh thật cho từng thẻ, ví dụ ảnh từng khu vực, không gian hay thiết bị của shop. Không dùng khi chưa đủ ảnh cho mọi thẻ; khi đó chọn FeatureGrid01.',
      preview: 'featuregrid/fg02.webp',
      usesProps: ['heading', 'intro', 'columns', 'items', 'background', 'paddingY', 'maxWidth'],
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
      label: 'Danh sách thẻ',
      itemLabel: 'Thẻ',
      minItems: 1,
      maxItems: 12,
      group: 'Nội dung',
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
      itemProps: {
        icon: {
          kind: 'icon',
          label: 'Biểu tượng',
          set: 'lucide',
          group: '_',
          order: 1,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        image: {
          kind: 'image',
          label: 'Ảnh',
          preset: '800x600,cover',
          allowFocalPoint: true,
          group: '_',
          order: 2,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        title: {
          kind: 'text',
          label: 'Tiêu đề',
          maxLength: 80,
          multiline: false,
          group: '_',
          order: 3,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        description: {
          kind: 'richText',
          label: 'Mô tả',
          profile: 'inline',
          maxLength: 300,
          group: '_',
          order: 4,
          editableInSystemPage: false,
          since: '1.0.0',
        },
        link: {
          kind: 'link',
          label: 'Liên kết',
          allowKinds: ['page', 'systemPage', 'external', 'anchor'],
          group: '_',
          order: 5,
          editableInSystemPage: false,
          since: '1.0.0',
        },
      },
    },
    columns: {
      kind: 'select',
      label: 'Số cột',
      default: '3',
      options: [
        { value: '2', label: '2 cột' },
        { value: '3', label: '3 cột' },
        { value: '4', label: '4 cột' },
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
