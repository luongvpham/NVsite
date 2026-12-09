import { frameColorVars } from '@vsite/theme-engine';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from './cx';

const PADDING = { md: 'p-5', lg: 'p-7' } as const;

export interface CardProps {
  padding?: keyof typeof PADDING;
  interactive?: boolean;
  as?: 'div' | 'article' | 'li';
  children?: ReactNode;
}

/**
 * Nền `surface` của thẻ là một khung màu (#129): đặt lại bộ màu chữ/nút theo `on-surface`, để thẻ nằm trong khối nền
 * `primary` không kế thừa chữ sáng của khối. Theme thường: `on-surface` = `text` ⇒ y như trước (R1).
 */
const SURFACE_FRAME = { ...frameColorVars('surface'), color: 'var(--vs-color-text)' } as CSSProperties;

/** Thẻ: viền/nền/bo góc/bóng đều từ theme (`vs-*`). */
export function Card({
  padding = 'md',
  interactive = false,
  as: Tag = 'div',
  children,
}: CardProps) {
  return (
    <Tag
      className={cx(
        'flex flex-col gap-(--vs-stack-sm) rounded-vs border border-vs-border bg-vs-surface shadow-vs',
        Object.hasOwn(PADDING, padding) ? PADDING[padding] : PADDING.md,
        interactive && 'transition-transform hover:-translate-y-0.5',
      )}
      style={SURFACE_FRAME}
    >
      {children}
    </Tag>
  );
}
