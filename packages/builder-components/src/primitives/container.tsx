import type { ReactNode } from 'react';
import { cx } from './cx';
import { MAX_WIDTH_CLASS, type MaxWidth } from './shell-values';

export interface ContainerProps {
  /** Bề rộng tối đa của nội dung; `full` = không giới hạn. */
  width?: MaxWidth;
  /** Lề hai bên `--vs-gutter`. */
  gutter?: boolean;
  children?: ReactNode;
}

/** Lớp nội dung: căn giữa, giới hạn bề rộng theo token khung (`--vs-content-*`), lề `--vs-gutter`. */
export function Container({ width = 'xl', gutter = true, children }: ContainerProps) {
  return (
    <div
      data-vs-container=""
      className={cx(
        'mx-auto w-full',
        Object.hasOwn(MAX_WIDTH_CLASS, width) ? MAX_WIDTH_CLASS[width] : MAX_WIDTH_CLASS.xl,
        gutter && 'px-(--vs-gutter)',
      )}
    >
      {children}
    </div>
  );
}
