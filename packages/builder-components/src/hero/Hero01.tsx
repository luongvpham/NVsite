import type { HeroProps } from '../../generated/component-types';
import { BlockShell, Media, Overlay } from '../primitives';
import { shellOf } from '../shared/block-frame';
import { HeroContent, HERO_IMAGE_PRESET } from './hero-content';

/**
 * Hero01 — ảnh nền phủ toàn khối (lớp media của `BlockShell`), lớp phủ tối + gradient dưới chữ (R8), chữ sáng. Mặc định
 * tràn viền (#124); thiếu ảnh vẫn đọc được trên lớp phủ.
 */
export default function Hero01({ image, overlayOpacity, align, ...props }: HeroProps) {
  return (
    <BlockShell
      {...shellOf(props)}
      defaultMaxWidth="full"
      tone="inverse"
      minHeight="hero"
      media={<Media image={image} preset={HERO_IMAGE_PRESET} ratio="fill" priority edit="image" />}
      overlay={<Overlay opacity={overlayOpacity} />}
    >
      {/* Bóng chữ: tách chữ trắng khỏi vùng ảnh sáng mà lớp phủ chưa đủ tối (R8). */}
      <div
        className={`[text-shadow:0_1px_3px_rgb(0_0_0/0.6)] ${align === 'center' ? 'mx-auto max-w-(--vs-content-md)' : 'max-w-2xl'}`}
      >
        <HeroContent {...props} align={align} tone="inverse" />
      </div>
    </BlockShell>
  );
}
