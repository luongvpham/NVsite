import type { HeroProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockShell, Media } from '../primitives';
import { shellOf } from '../shared/block-frame';
import { HeroContent, HERO_IMAGE_PRESET } from './hero-content';

/**
 * Hero02 — chữ + ảnh. Khối hẹp: xếp dọc (chữ trước, ảnh sau); khối từ `@3xl` (48rem): chia đôi — theo bề rộng KHỐI, không
 * theo cửa sổ (R5). Thiếu ảnh trên site ⇒ chỉ còn cột chữ (editor vẫn chừa ô giữ chỗ ảnh). Mặc định tràn viền (#124).
 */
export default function Hero02({ image, align, ...props }: HeroProps) {
  const ctx = useRenderContext();
  const split = Boolean(image?.imageId) || ctx.editing;
  return (
    <BlockShell {...shellOf(props)} defaultMaxWidth="full">
      <div
        data-grid=""
        className={`grid grid-cols-1 items-center gap-(--vs-stack-lg) ${split ? '@3xl:grid-cols-2' : ''}`}
      >
        <HeroContent {...props} align={align} />
        <Media image={image} preset={HERO_IMAGE_PRESET} ratio="4/3" priority edit="image" />
      </div>
    </BlockShell>
  );
}
