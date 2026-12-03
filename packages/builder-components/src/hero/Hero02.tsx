import { colorVar, headingFontVar } from '@vsite/theme-engine';
import type { HeroProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { HeroButtons, HeroEyebrow, HeroSubtitle } from './hero-parts';

/** Hero02 — chia đôi: chữ trái, ảnh phải. */
export default function Hero02({ title, subtitle, image, align, cta, cta2, eyebrow }: HeroProps) {
  const ctx = useRenderContext();
  const imageUrl = image ? ctx.resolveImage(image.imageId, '1600x900,cover') : undefined;

  return (
    <section className="flex min-h-[400px] items-stretch gap-8 px-6">
      <div className={`flex flex-1 flex-col justify-center ${align === 'center' ? 'text-center' : 'text-left'}`}>
        <HeroEyebrow eyebrow={eyebrow} />
        <h1 className="text-3xl font-bold" style={{ fontFamily: headingFontVar }}>
          {title}
        </h1>
        <HeroSubtitle subtitle={subtitle} />
        <HeroButtons cta={cta} cta2={cta2} />
      </div>
      <div
        className="flex-1 bg-cover bg-center"
        style={{ backgroundColor: colorVar('surface'), ...(imageUrl ? { backgroundImage: `url(${imageUrl})` } : {}) }}
        aria-hidden
      />
    </section>
  );
}
