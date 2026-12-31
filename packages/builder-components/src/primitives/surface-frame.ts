import { frameColorVars } from '@vsite/theme-engine';
import type { CSSProperties } from 'react';

/**
 * Bộ màu cho mảng nền `surface` (#129): đặt lại chữ/nút theo `on-surface`, để mảng nằm trong khối nền `primary` không kế thừa
 * chữ sáng của khối. Theme thường: `on-surface` = `text` ⇒ y như trước (R1). Đi cùng class `bg-vs-surface`.
 */
export const SURFACE_FRAME = {
  ...frameColorVars('surface'),
  color: 'var(--vs-color-text)',
} as CSSProperties;
