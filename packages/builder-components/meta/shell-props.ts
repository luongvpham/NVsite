import type { ColorPropDef, SelectPropDef } from './prop-kinds';

/**
 * 3 prop khung chung của MỌI khối (#124, WEBSITE-010) — nguồn duy nhất: 13 manifest (kể cả Section) spread
 * `...shellProps(...)`, không chép bảng prop sang chỗ khác. Tập giá trị phải trùng bảng ánh xạ của `BlockShell`
 * (`src/primitives/shell-values.ts`); `shell-props.test.ts` buộc hai nơi khớp nhau.
 *
 * - `background`: key màu theme; trống = trong suốt (KHÔNG có `default`, Q1).
 * - `paddingY`: none/sm/md/lg = 0/40/70/100% `--vs-section-gap`; trống = `lg` ở gốc trang, `none` khi lồng.
 * - `maxWidth`: md/lg/xl/full = 768/1024/1280/tràn; trống = mặc định của khối (`maxWidthDefault`).
 *
 * `default` chỉ là tài liệu (codegen không đọc, lock không so). Không prop nào vào `requiresProps` (additive, #43).
 */
export const SHELL_PROP_NAMES = ['background', 'paddingY', 'maxWidth'] as const;
export type ShellPropName = (typeof SHELL_PROP_NAMES)[number];

/** Nhóm Inspector của 3 prop khung (A1). */
export const SHELL_GROUP = 'Khung';

export function shellProps(opts: { maxWidthDefault: 'xl' | 'full' }): {
  background: ColorPropDef;
  paddingY: SelectPropDef;
  maxWidth: SelectPropDef;
} {
  return {
    background: {
      kind: 'color',
      label: 'Màu nền',
      allowCustom: false,
      group: SHELL_GROUP,
      order: 1,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    paddingY: {
      kind: 'select',
      label: 'Khoảng cách trên dưới',
      default: 'lg',
      options: [
        { value: 'none', label: 'Không' },
        { value: 'sm', label: 'Hẹp' },
        { value: 'md', label: 'Vừa' },
        { value: 'lg', label: 'Rộng' },
      ],
      group: SHELL_GROUP,
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    maxWidth: {
      kind: 'select',
      label: 'Bề rộng tối đa',
      default: opts.maxWidthDefault,
      options: [
        { value: 'md', label: 'Hẹp 768px' },
        { value: 'lg', label: '1024px' },
        { value: 'xl', label: '1280px' },
        { value: 'full', label: 'Tràn viền' },
      ],
      group: SHELL_GROUP,
      order: 3,
      editableInSystemPage: false,
      since: '1.0.0',
    },
  };
}
