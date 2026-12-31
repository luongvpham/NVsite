import type { ReactNode } from 'react';
import { useItemAttrs } from '../shared/editable';
import { cx } from './cx';
import { SURFACE_FRAME } from './surface-frame';

/** Đệm nhân hệ số recipe `density` (WEBSITE-011 T4); không phong cách ⇒ đúng `p-5`/`p-7` cũ (R1). */
const PADDING = {
  md: 'p-[calc(1.25rem*var(--vs-density,1))]',
  lg: 'p-[calc(1.75rem*var(--vs-density,1))]',
} as const;

/**
 * Viền/bóng/bo góc theo recipe `card` (`--vs-card-*`), nâng khi hover theo `motion` (`--vs-card-lift`, `--vs-motion-duration`).
 * Fallback = `border-vs-border`, `shadow-vs`, `rounded-vs`, `hover:-translate-y-0.5` cũ ngay tại chỗ dùng (R1, R2).
 */
const CARD_RECIPE = cx(
  'rounded-[var(--vs-card-radius,var(--vs-radius,0.5rem))] border',
  'border-[color:var(--vs-card-border,var(--vs-color-border,#e5e7eb))]',
  '[box-shadow:var(--vs-card-shadow,var(--vs-shadow,0_1px_3px_rgb(0_0_0_/_0.08)))]',
);

/** Đổ bóng đậm khi trỏ vào hoặc khi focus nằm trong thẻ (WEBSITE-014) — có ở mọi phong cách, kể cả thẻ phẳng. */
const CARD_ELEVATE = cx(
  'transition-shadow duration-[var(--vs-motion-duration,150ms)] motion-reduce:transition-none',
  'hover:[box-shadow:0_12px_28px_rgb(0_0_0_/_0.18)] focus-within:[box-shadow:0_12px_28px_rgb(0_0_0_/_0.18)]',
);

export interface CardProps {
  padding?: keyof typeof PADDING;
  interactive?: boolean;
  /** Đổ bóng khi trỏ/focus; không dùng cùng `interactive` (hai `transition` đè nhau). */
  elevate?: boolean;
  as?: 'div' | 'article' | 'li';
  /** #136 — thẻ là mục thứ mấy (vị trí gốc) trong `items`. */
  itemIndex?: number;
  children?: ReactNode;
}

/** Thẻ: viền/nền/bo góc/bóng đều từ theme (`vs-*`) qua biến recipe. */
export function Card({
  padding = 'md',
  interactive = false,
  elevate = false,
  as: Tag = 'div',
  itemIndex,
  children,
}: CardProps) {
  const itemAttrs = useItemAttrs();
  return (
    <Tag
      {...(itemIndex === undefined ? {} : itemAttrs(itemIndex))}
      className={cx(
        'flex flex-col gap-(--vs-stack-sm) bg-vs-surface',
        CARD_RECIPE,
        Object.hasOwn(PADDING, padding) ? PADDING[padding] : PADDING.md,
        interactive &&
          'transition-transform duration-[var(--vs-motion-duration,150ms)] hover:translate-y-[var(--vs-card-lift,-0.125rem)]',
        elevate && CARD_ELEVATE,
      )}
      style={SURFACE_FRAME}
    >
      {children}
    </Tag>
  );
}
