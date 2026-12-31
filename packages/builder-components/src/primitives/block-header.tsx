import { sanitizeRichText } from '../sanitize-html';
import { EditableText } from '../shared/editable';
import { cx } from './cx';
import { Eyebrow, hasVisibleText, Heading, RichText, type Tone } from './typography';

export interface BlockHeaderProps {
  eyebrow?: string;
  heading?: string;
  /** richText profile `inline`. */
  intro?: string;
  align?: 'start' | 'center';
  level?: 1 | 2;
  tone?: Tone;
  /** #136 — đường dẫn prop; mặc định đúng tên `eyebrow`/`heading`/`intro`, khối đặt tên prop khác thì đổi ở đây. */
  edit?: { eyebrow?: string; heading?: string; intro?: string };
}

/**
 * Phần trang trí của recipe `heading` (WEBSITE-011 T4): luôn render, `aria-hidden`, mặc định `display:none` (R1). `eyebrow` ⇒ vạch
 * ngắn đầu khối (`order:-1`), `rule` ⇒ vạch dưới tiêu đề. Màu `--vs-accent` của khung (nền primary ⇒ màu on-primary, #129).
 */
const HEADING_DECO = cx(
  '[display:var(--vs-heading-deco,none)] [order:var(--vs-heading-deco-order,0)]',
  'w-[var(--vs-heading-deco-width,2rem)] h-[var(--vs-heading-deco-height,2px)]',
  'bg-[var(--vs-accent,var(--vs-color-primary,#7c3aed))]',
);

/** Đầu khối: eyebrow + tiêu đề + giới thiệu. Tất cả trống ⇒ không render. */
export function BlockHeader({
  eyebrow,
  heading,
  intro,
  align = 'start',
  level = 2,
  tone,
  edit,
}: BlockHeaderProps) {
  const paths = { eyebrow: 'eyebrow', heading: 'heading', intro: 'intro', ...edit };
  const hasHeading = Boolean(heading?.trim());
  const hasIntro = Boolean(intro && hasVisibleText(sanitizeRichText(intro, 'inline')));
  if (!eyebrow?.trim() && !hasHeading && !hasIntro) return null;
  const sub: Tone = tone === 'inverse' ? 'inverse' : 'muted';
  return (
    <div
      className={cx(
        'mb-[calc(var(--vs-stack-lg)*var(--vs-density,1))] flex flex-col gap-(--vs-stack-sm)',
        align === 'center' && 'mx-auto max-w-(--vs-content-md) items-center text-center',
      )}
    >
      <Eyebrow tone={sub} edit={paths.eyebrow}>
        {eyebrow}
      </Eyebrow>
      {hasHeading ? (
        <Heading level={level} tone={tone}>
          <EditableText path={paths.heading} value={heading} />
        </Heading>
      ) : null}
      <span aria-hidden="true" data-vs-heading-deco="" className={HEADING_DECO} />
      <RichText html={intro} profile="inline" tone={sub} edit={paths.intro} />
    </div>
  );
}
