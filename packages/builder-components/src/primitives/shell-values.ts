import { sectionGapVar, themeColorKeys } from '@vsite/theme-engine';

/**
 * Bảng giá trị của 3 prop khung (#124) — `const` object + union (#19). Tập giá trị PHẢI trùng với
 * `meta/shell-props.ts` (Registry); `shell-props.test.ts` buộc hai nơi khớp nhau.
 */
export const PADDING_Y = {
  none: '0',
  sm: `calc(${sectionGapVar} * 0.4)`,
  md: `calc(${sectionGapVar} * 0.7)`,
  lg: sectionGapVar,
} as const;
export type PaddingY = keyof typeof PADDING_Y;

/** Class đầy đủ (chuỗi literal để Tailwind quét được); `full` = không giới hạn. */
export const MAX_WIDTH_CLASS = {
  md: 'max-w-(--vs-content-md)',
  lg: 'max-w-(--vs-content-lg)',
  xl: 'max-w-(--vs-content-xl)',
  full: '',
} as const;
export type MaxWidth = keyof typeof MAX_WIDTH_CLASS;

export const PADDING_Y_VALUES = Object.keys(PADDING_Y) as PaddingY[];
export const MAX_WIDTH_VALUES = Object.keys(MAX_WIDTH_CLASS) as MaxWidth[];

const isKeyOf = <T extends object>(table: T, value: unknown): value is keyof T =>
  typeof value === 'string' && Object.hasOwn(table, value);

/** Giá trị lạ/cũ/không phải chuỗi ⇒ `undefined` (= trống, plan §7 R3). Không bao giờ trả chuỗi ngoài bảng. */
export const asPaddingY = (value: unknown): PaddingY | undefined =>
  isKeyOf(PADDING_Y, value) ? value : undefined;
export const asMaxWidth = (value: unknown): MaxWidth | undefined =>
  isKeyOf(MAX_WIDTH_CLASS, value) ? value : undefined;
/** Key màu theme (`config/theme-tokens.json`); key lạ (`muted`, `#ff0000`) ⇒ `undefined` = trong suốt (A4). */
export const asBackground = (value: unknown): string | undefined =>
  typeof value === 'string' && themeColorKeys.includes(value) ? value : undefined;
