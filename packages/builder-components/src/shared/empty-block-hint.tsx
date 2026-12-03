import { colorVar, radiusVar } from '@vsite/theme-engine';
import type { ReactNode } from 'react';
import { useRenderContext } from '../context';

/** Khung gợi ý (viền đứt, chữ phụ) cho editor/preview khi khối chưa có gì để hiện (#121, plan §7 R1). */
export function HintFrame({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="border border-dashed p-6 text-center text-sm"
      style={{ borderColor: colorVar('border'), borderRadius: radiusVar, color: colorVar('textMuted') }}
    >
      {children}
    </div>
  );
}

/**
 * Khối rỗng (R1): editor (`ctx.editing`) hiện khung gợi ý "{label} — thêm nội dung ở bảng bên phải" để khối có chiều cao,
 * chọn và xoá được; site công khai trả `null`, không để lại khoảng trống. `label` là nhãn khối người dùng thấy ở palette
 * (`manifest.label`).
 */
export function EmptyBlockHint({ label }: { label: string }) {
  const ctx = useRenderContext();
  return ctx.editing ? <HintFrame>{label} — thêm nội dung ở bảng bên phải</HintFrame> : null;
}
