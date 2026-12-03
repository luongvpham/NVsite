import type { ReactNode } from 'react';

/**
 * Số cột theo bề rộng KHỐI (container query của `BlockShell`), không theo cửa sổ (R5). Mốc A7: `@md` = 28rem quá hẹp
 * nên 2 cột từ `@xl` (36rem), 3 từ `@3xl` (48rem), 4–6 từ `@5xl` (64rem). Chuỗi literal để Tailwind quét được.
 */
const COLS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 @xl:grid-cols-2',
  3: 'grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3',
  4: 'grid-cols-1 @xl:grid-cols-2 @5xl:grid-cols-4',
  5: 'grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-5',
  6: 'grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-6',
} as const;
export type GridCols = keyof typeof COLS;

export interface GridProps {
  cols?: GridCols;
  children?: ReactNode;
}

export function Grid({ cols = 3, children }: GridProps) {
  const cls = Object.hasOwn(COLS, cols) ? COLS[cols] : COLS[3];
  return (
    <div data-grid="" className={`grid gap-(--vs-stack-md) ${cls}`}>
      {children}
    </div>
  );
}
