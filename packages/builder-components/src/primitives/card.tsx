import type { ReactNode } from 'react';
import { cx } from './cx';

const PADDING = { md: 'p-5', lg: 'p-7' } as const;

export interface CardProps {
  padding?: keyof typeof PADDING;
  interactive?: boolean;
  as?: 'div' | 'article' | 'li';
  children?: ReactNode;
}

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
    >
      {children}
    </Tag>
  );
}
