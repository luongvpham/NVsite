import type { ImageValue } from '../../meta/value-shapes';
import { useRenderContext } from '../context';
import { cx } from './cx';

const RATIO = {
  '16/9': 'relative aspect-16/9 rounded-vs',
  '4/3': 'relative aspect-4/3 rounded-vs',
  '1/1': 'relative aspect-square rounded-vs',
  '3/4': 'relative aspect-3/4 rounded-vs',
  fill: 'absolute inset-0',
} as const;
type Ratio = keyof typeof RATIO;

export interface MediaProps {
  image?: ImageValue;
  /** Preset của `config/image-presets.json` — PHẢI khớp `preset` của prop trong manifest (invariant 7). */
  preset: string;
  /** `fill` = phủ toàn khung cha (lớp nền của `BlockShell`). */
  ratio?: Ratio;
  fit?: 'cover' | 'contain';
  /** Ảnh đầu trang (Hero): tải ngay + `fetchpriority=high` để không chậm LCP; còn lại tải lười. */
  priority?: boolean;
}

/** Ảnh qua `ctx.resolveImage` (#53). Thiếu ảnh: editor hiện ô giữ chỗ, site không render. */
export function Media({ image, preset, ratio = '16/9', fit = 'cover', priority = false }: MediaProps) {
  const ctx = useRenderContext();
  const frame = cx('overflow-hidden', Object.hasOwn(RATIO, ratio) ? RATIO[ratio] : RATIO['16/9']);
  if (!image?.imageId) {
    return ctx.editing ? (
      <div
        data-vs-media-placeholder=""
        className={cx(frame, 'border border-dashed border-vs-border bg-vs-surface')}
      />
    ) : null;
  }
  return (
    <div className={frame}>
      <img
        src={ctx.resolveImage(image.imageId, preset)}
        alt={image.alt ?? ''}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        className={cx('h-full w-full', fit === 'contain' ? 'object-contain' : 'object-cover')}
      />
    </div>
  );
}
