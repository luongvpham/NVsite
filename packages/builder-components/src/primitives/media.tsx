import type { ImageValue } from '../../meta/value-shapes';
import { useRenderContext } from '../context';
import { useEditAttrs } from '../shared/editable';
import { cx } from './cx';

/**
 * Khung ảnh theo recipe `media` (WEBSITE-011 T4): bo góc `--vs-media-radius`, khung `--vs-media-frame` (box-shadow, không đổi
 * kích thước). Fallback = `rounded-vs` cũ, không khung (R1). `fill` (lớp nền khối) không theo recipe.
 */
const FRAME =
  'rounded-[var(--vs-media-radius,var(--vs-radius,0.5rem))] [box-shadow:var(--vs-media-frame,none)]';
const RATIO = {
  '16/9': `relative aspect-16/9 ${FRAME}`,
  '4/3': `relative aspect-4/3 ${FRAME}`,
  '3/1': `relative aspect-3/1 ${FRAME}`,
  '1/1': `relative aspect-square ${FRAME}`,
  '3/4': `relative aspect-3/4 ${FRAME}`,
  /** Tỉ lệ gốc của ảnh (preset `inside`): khung ôm ảnh, không cắt. */
  auto: `relative ${FRAME}`,
  /** Cao theo ô cha (ô lưới `self-stretch`), tối thiểu 20rem; ảnh phủ kín, mép có thể bị cắt. */
  stretch: `relative min-h-80 ${FRAME}`,
  /** Khung tròn (WEBSITE-014): không theo bo góc của recipe `media`, chỉ giữ khung `--vs-media-frame`. */
  circle: 'relative aspect-square rounded-full [box-shadow:var(--vs-media-frame,none)]',
  fill: 'absolute inset-0',
} as const;
type Ratio = keyof typeof RATIO;

export interface MediaProps {
  image?: ImageValue;
  /** Preset của `config/image-presets.json` — PHẢI khớp `preset` của prop trong manifest (invariant 7). */
  preset: string;
  /** `fill` = phủ toàn khung cha (lớp nền của `BlockShell`); `auto` = tỉ lệ gốc của ảnh; `stretch` = cao theo ô cha. */
  ratio?: Ratio;
  fit?: 'cover' | 'contain';
  /** Ảnh đầu trang (Hero): tải ngay + `fetchpriority=high` để không chậm LCP; còn lại tải lười. */
  priority?: boolean;
  /** #136 — đường dẫn prop ảnh. */
  edit?: string;
}

/** Ảnh qua `ctx.resolveImage` (#53). Thiếu ảnh: editor hiện ô giữ chỗ, site không render. */
export function Media({ image, preset, ratio = '16/9', fit = 'cover', priority = false, edit }: MediaProps) {
  const ctx = useRenderContext();
  const editAttrs = useEditAttrs();
  const r: Ratio = Object.hasOwn(RATIO, ratio) ? ratio : '16/9';
  const frame = cx('overflow-hidden', RATIO[r]);
  if (!image?.imageId) {
    return ctx.editing ? (
      <div
        {...editAttrs(edit)}
        data-vs-media-placeholder=""
        className={cx(frame, 'border border-dashed border-vs-border bg-vs-surface')}
      />
    ) : null;
  }
  return (
    <div {...editAttrs(edit)} className={frame}>
      <img
        src={ctx.resolveImage(image.imageId, preset)}
        alt={image.alt ?? ''}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        className={imgClass(r, fit)}
      />
    </div>
  );
}

/** `auto`: ảnh tự quyết chiều cao theo tỉ lệ gốc; `stretch`: ảnh nằm tuyệt đối để khung cao theo ô cha, không theo ảnh. */
function imgClass(ratio: Ratio, fit: 'cover' | 'contain'): string {
  if (ratio === 'auto') return 'h-auto w-full';
  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';
  return ratio === 'stretch' ? `absolute inset-0 h-full w-full ${fitClass}` : `h-full w-full ${fitClass}`;
}
