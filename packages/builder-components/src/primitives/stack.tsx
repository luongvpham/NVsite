import type { ReactNode } from 'react';
import { cx } from './cx';

const GAP = {
  sm: 'gap-(--vs-stack-sm)',
  md: 'gap-(--vs-stack-md)',
  lg: 'gap-(--vs-stack-lg)',
} as const;
const ALIGN = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const;

export interface StackProps {
  gap?: keyof typeof GAP;
  align?: keyof typeof ALIGN;
  children?: ReactNode;
}

/** Cột dọc với khoảng cách theo token khung `--vs-stack-*`. */
export function Stack({ gap = 'md', align = 'stretch', children }: StackProps) {
  return (
    <div
      className={cx(
        'flex flex-col',
        Object.hasOwn(GAP, gap) ? GAP[gap] : GAP.md,
        Object.hasOwn(ALIGN, align) ? ALIGN[align] : ALIGN.stretch,
      )}
    >
      {children}
    </div>
  );
}
