import { sanitizeRichText } from '../sanitize-html';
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
}

/** Đầu khối: eyebrow + tiêu đề + giới thiệu. Tất cả trống ⇒ không render. */
export function BlockHeader({
  eyebrow,
  heading,
  intro,
  align = 'start',
  level = 2,
  tone,
}: BlockHeaderProps) {
  const hasHeading = Boolean(heading?.trim());
  const hasIntro = Boolean(intro && hasVisibleText(sanitizeRichText(intro, 'inline')));
  if (!eyebrow?.trim() && !hasHeading && !hasIntro) return null;
  const sub: Tone = tone === 'inverse' ? 'inverse' : 'muted';
  return (
    <div
      className={cx(
        'mb-(--vs-stack-lg) flex flex-col gap-(--vs-stack-sm)',
        align === 'center' && 'mx-auto max-w-(--vs-content-md) items-center text-center',
      )}
    >
      <Eyebrow tone={sub}>{eyebrow}</Eyebrow>
      {hasHeading ? (
        <Heading level={level} tone={tone}>
          {heading}
        </Heading>
      ) : null}
      <RichText html={intro} profile="inline" tone={sub} />
    </div>
  );
}
