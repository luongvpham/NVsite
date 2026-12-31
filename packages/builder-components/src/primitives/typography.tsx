import type { ReactNode } from 'react';
import { sanitizeRichText } from '../sanitize-html';
import { EditableText, useEditAttrs } from '../shared/editable';
import { cx } from './cx';

/** `muted` qua biến recipe `--vs-muted-color` (chiều `contrast`, WEBSITE-011 T4); không phong cách ⇒ đúng `text-vs-text-muted` cũ (R1). */
const TONE = {
  default: '',
  muted: 'text-[var(--vs-muted-color,var(--vs-color-text-muted,#6b7280))]',
  inverse: 'text-white',
} as const;
export type Tone = keyof typeof TONE;
const toneClass = (t: Tone | undefined): string => (t && Object.hasOwn(TONE, t) ? TONE[t] : '');

const HEADING_SIZE = {
  display: 'text-vs-display',
  h1: 'text-vs-h1',
  h2: 'text-vs-h2',
  h3: 'text-vs-h3',
} as const;
export type HeadingSize = keyof typeof HEADING_SIZE;
const HEADING_TAG = { 1: 'h1', 2: 'h2', 3: 'h3', 4: 'h4', 5: 'h5', 6: 'h6' } as const;
type HeadingLevel = keyof typeof HEADING_TAG;
const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h3',
  5: 'h3',
  6: 'h3',
};

const TEXT_SIZE = { body: 'text-vs-body', small: 'text-vs-small' } as const;
type TextSize = keyof typeof TEXT_SIZE;
const textSizeClass = (s: TextSize): string =>
  Object.hasOwn(TEXT_SIZE, s) ? TEXT_SIZE[s] : TEXT_SIZE.body;

/** Có chữ thật sau khi bỏ thẻ (HTML đã sanitize). */
export const hasVisibleText = (safeHtml: string): boolean =>
  /\S/.test(safeHtml.replace(/<[^>]*>/g, ''));

export interface HeadingProps {
  level?: HeadingLevel;
  size?: HeadingSize;
  tone?: Tone;
  children?: ReactNode;
}

/**
 * Đậm/hoa/khoảng chữ theo recipe (`--vs-heading-weight`/`-case`/`-tracking`, WEBSITE-011 T4); fallback = `font-semibold`, không
 * đổi hoa, tracking thường như trước (R1).
 */
const HEADING_RECIPE =
  '[font-weight:var(--vs-heading-weight,600)] [text-transform:var(--vs-heading-case,none)] [letter-spacing:var(--vs-heading-tracking,normal)]';

/**
 * Tiêu đề: font heading của theme, cỡ chữ `text-vs-*` (co theo khối, nhân `--vs-font-scale`). Chuỗi dài không dấu cách
 * xuống dòng được (`overflow-wrap:anywhere`); không `overflow-hidden` để dấu chồng (Ở Ặ Ỷ) không bị cắt (R4).
 * `tone` mặc định kế thừa màu chữ của khung.
 */
export function Heading({ level = 2, size, tone, children }: HeadingProps) {
  const lvl: HeadingLevel = Object.hasOwn(HEADING_TAG, level) ? level : 2;
  const Tag = HEADING_TAG[lvl];
  const s = size && Object.hasOwn(HEADING_SIZE, size) ? size : DEFAULT_SIZE[lvl];
  return (
    <Tag
      className={cx(
        'font-vs-heading text-balance wrap-anywhere',
        HEADING_RECIPE,
        HEADING_SIZE[s],
        toneClass(tone),
      )}
    >
      {children}
    </Tag>
  );
}

export interface TextProps {
  size?: TextSize;
  tone?: Tone;
  as?: 'p' | 'span' | 'div';
  children?: ReactNode;
}

export function Text({ size = 'body', tone, as: Tag = 'p', children }: TextProps) {
  return (
    <Tag className={cx('wrap-break-word', textSizeClass(size), toneClass(tone))}>{children}</Tag>
  );
}

export interface RichTextPrimitiveProps {
  html?: string;
  /** Profile của `config/sanitize-profiles.json` — PHẢI khớp `profile` của prop trong manifest (invariant 7). */
  profile: 'inline' | 'basic';
  size?: TextSize;
  tone?: Tone;
  /** #136 — đường dẫn prop, gắn lên chính phần tử mang HTML. */
  edit?: string;
}

/**
 * Kiểu cho HTML profile `basic` (`config/sanitize-profiles.json`: p, h2–h4, ul/ol/li, blockquote, a…). Preflight của
 * Tailwind xoá kiểu mặc định của các thẻ này ⇒ chèn thẳng HTML thì danh sách mất dấu, tiêu đề phụ như đoạn thường.
 * Mọi chỗ chèn HTML `basic` PHẢI bọc bằng phần tử có `{...PROSE}` (`src/rich-prose.test.tsx` giữ). Chỉ token `vs-*`.
 */
export const PROSE = {
  'data-vs-prose': '',
  className: cx(
    '[&>*+*]:mt-(--vs-stack-sm)',
    '[&_h2]:font-vs-heading [&_h2]:text-vs-h2 [&_h2]:font-semibold [&_h2]:text-balance',
    '[&_h3]:font-vs-heading [&_h3]:text-vs-h3 [&_h3]:font-semibold [&_h3]:text-balance',
    '[&_h4]:font-vs-heading [&_h4]:font-semibold',
    '[&>h2:not(:first-child)]:mt-(--vs-stack-md) [&>h3:not(:first-child)]:mt-(--vs-stack-md)',
    '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-(--vs-stack-md) [&_ol]:ps-(--vs-stack-md) [&_li+li]:mt-1',
    '[&_blockquote]:border-s-4 [&_blockquote]:border-vs-primary [&_blockquote]:ps-(--vs-stack-sm) [&_blockquote]:italic',
    '[&_a]:text-vs-primary [&_a]:underline [&_a]:underline-offset-2',
  ),
} as const;

/** HTML do chủ shop nhập: sanitize theo profile rồi mới chèn. Không còn chữ sau sanitize ⇒ không render. */
export function RichText({ html, profile, size = 'body', tone, edit }: RichTextPrimitiveProps) {
  const editAttrs = useEditAttrs();
  const safe = html ? sanitizeRichText(html, profile).trim() : '';
  if (!hasVisibleText(safe)) return null;
  const base = cx('wrap-break-word', textSizeClass(size), toneClass(tone));
  // HTML đã sanitize theo `profile`.
  return profile === 'inline' ? (
    <p {...editAttrs(edit)} className={base} dangerouslySetInnerHTML={{ __html: safe }} />
  ) : (
    <div {...editAttrs(edit)} data-vs-prose="" className={cx(base, PROSE.className)} dangerouslySetInnerHTML={{ __html: safe }} />
  );
}

export interface EyebrowProps {
  tone?: Tone;
  children?: string;
  /** #136 — đường dẫn prop. */
  edit?: string;
}

/**
 * Dòng chữ nhỏ trên tiêu đề; trống hoặc chỉ khoảng trắng ⇒ không render. Gạch trang trí phía trước (`aria-hidden`) chỉ hiện khi
 * recipe `ornament='line'` đặt `--vs-ornament-line` — mặc định `display:none` nên không phong cách thì y như trước (R1).
 */
export function Eyebrow({ tone, children, edit }: EyebrowProps) {
  return children?.trim() ? (
    <p className={cx('text-vs-small font-medium tracking-wide uppercase', toneClass(tone))}>
      <span
        aria-hidden="true"
        className="me-2 h-px w-6 bg-current align-middle [display:var(--vs-ornament-line,none)]"
      />
      <EditableText path={edit} value={children} />
    </p>
  ) : null;
}
