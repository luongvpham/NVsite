import { headingFontVar } from '@vsite/theme-engine';
import type { HeroProps } from '../../generated/component-types';
import { BlockShell, Media } from '../primitives';
import { shellOf } from '../shared/block-frame';
import { HeroButtons, HeroEyebrow, HeroSubtitle } from './hero-parts';

/** Khớp manifest `image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
const IMAGE_PRESET = '1600x900,cover';

/** Hero01 — ảnh nền toàn khối (lớp media của `BlockShell`), chữ sáng trên lớp phủ tối. Mặc định tràn viền (#124). */
export default function Hero01({ title, subtitle, image, overlayOpacity, align, cta, cta2, eyebrow, ...props }: HeroProps) {
  const center = align === 'center';
  return (
    <BlockShell
      {...shellOf(props)}
      defaultMaxWidth="full"
      tone="inverse"
      minHeight="hero"
      media={<Media image={image} preset={IMAGE_PRESET} ratio="fill" />}
      overlay={<div className="absolute inset-0 bg-black" style={{ opacity: (overlayOpacity ?? 35) / 100 }} />}
    >
      <div className={`max-w-xl ${center ? 'mx-auto text-center' : 'text-left'}`}>
        <HeroEyebrow eyebrow={eyebrow} />
        <h1 className="text-3xl font-bold" style={{ fontFamily: headingFontVar }}>
          {title}
        </h1>
        <HeroSubtitle subtitle={subtitle} />
        <HeroButtons cta={cta} cta2={cta2} />
      </div>
    </BlockShell>
  );
}
