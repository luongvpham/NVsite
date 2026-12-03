import { createContext, useContext } from 'react';

/**
 * Độ lồng của khung (#124): 0 = khối ở gốc trang; `BlockShell` cung cấp `depth + 1` cho con. Khối lồng (depth ≥ 1) không
 * cộng padding/gutter khi trống (plan §7 R2, A3).
 */
export const ShellContext = createContext<{ depth: number }>({ depth: 0 });

export function useShellDepth(): number {
  return useContext(ShellContext).depth;
}
