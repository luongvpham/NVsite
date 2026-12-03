import type { ReactNode } from 'react';
import { useRenderContext } from '../context';
import { BlockShell, type BlockShellProps } from '../primitives';

/** 3 prop khung của node (#124) — đọc từ props sinh từ manifest, chuyển nguyên cho `BlockShell` (tự lọc giá trị lạ, R3). */
export interface ShellPropValues {
  background?: unknown;
  paddingY?: unknown;
  maxWidth?: unknown;
}

export const shellOf = ({ background, paddingY, maxWidth }: ShellPropValues) => ({
  background,
  paddingY,
  maxWidth,
});

/**
 * Khối rỗng (R1, plan §7): site công khai trả `null` — KHÔNG có vỏ khung (không để lại khoảng trống cao bằng padding);
 * editor/preview (`ctx.editing`) đặt nội dung gợi ý trong `BlockShell` để khối có chiều cao, chọn/xoá được và gốc vẫn là
 * khung (`shell-coverage.node.test.tsx`).
 */
export function EditorOnlyShell({
  shell,
  children,
}: {
  shell: BlockShellProps;
  children: ReactNode;
}) {
  const ctx = useRenderContext();
  return ctx.editing ? <BlockShell {...shell}>{children}</BlockShell> : null;
}
