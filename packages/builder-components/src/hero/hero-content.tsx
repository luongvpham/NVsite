import type { HeroProps } from '../../generated/component-types';
import { ButtonGroup, Eyebrow, Heading, RichText, Stack, type Tone } from '../primitives';

/** Khớp manifest `image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
export const HERO_IMAGE_PRESET = '1600x900,cover';

type HeroContentProps = Pick<HeroProps, 'eyebrow' | 'title' | 'subtitle' | 'cta' | 'cta2' | 'align'> & {
  tone?: Tone;
};

/**
 * Phần chữ chung của Hero01/02: eyebrow → tiêu đề (h1, cỡ display) → mô tả (richText `inline`, sanitize; chuỗi thường của
 * dữ liệu cũ đi qua nguyên chữ) → nút `cta` rồi `cta2` (nút đầu tiên có label là nút chính; không label ⇒ ẩn).
 */
export function HeroContent({ eyebrow, title, subtitle, cta, cta2, align, tone }: HeroContentProps) {
  const center = align === 'center';
  return (
    <div className={center ? 'text-center' : 'text-left'}>
      <Stack gap="md" align={center ? 'center' : 'start'}>
        <Stack gap="sm" align={center ? 'center' : 'start'}>
          <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
          <Heading level={1} size="display" tone={tone}>
            {title}
          </Heading>
        </Stack>
        <RichText html={subtitle} profile="inline" tone={tone} />
        <ButtonGroup buttons={[cta, cta2]} size="lg" />
      </Stack>
    </div>
  );
}
