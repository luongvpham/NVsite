import { headingFontVar } from '@vsite/theme-engine';
import type { HeroProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { HeroButtons, HeroEyebrow, HeroSubtitle } from './hero-parts';

/** Hero01 — ảnh nền toàn khối. */
export default function Hero01({ title, subtitle, image, overlayOpacity, align, cta, cta2, eyebrow }: HeroProps) {
  const ctx = useRenderContext();
  const imageUrl = image ? ctx.resolveImage(image.imageId, '1600x900,cover') : undefined;

  return (
    <section
      className={`relative flex min-h-[400px] items-center bg-cover bg-center ${align === 'center' ? 'justify-center text-center' : 'justify-start text-left'}`}
      style={imageUrl ? { backgroundImage: `url(${imageUrl})` } : undefined}
    >
      <div className="absolute inset-0 bg-black" style={{ opacity: (overlayOpacity ?? 35) / 100 }} />
      <div className="relative z-10 max-w-xl px-6 text-white">
        <HeroEyebrow eyebrow={eyebrow} />
        <h1 className="text-3xl font-bold" style={{ fontFamily: headingFontVar }}>
          {title}
        </h1>
        <HeroSubtitle subtitle={subtitle} />
        <HeroButtons cta={cta} cta2={cta2} />
      </div>
    </section>
  );
}
