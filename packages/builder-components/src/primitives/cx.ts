import { clsx, type ClassValue } from 'clsx';

/**
 * Gộp class cho primitives = `clsx` thuần, KHÔNG `tailwind-merge` (plan §7 R7): tailwind-merge 2.x không biết utility tuỳ
 * biến `vs-*` (`text-vs-h2` là cỡ chữ hay màu?) nên gộp dễ xoá nhầm. Vì vậy primitives không nhận `className` đè lên
 * thuộc tính mà chúng tự quản — mỗi biến thể là một chuỗi class đầy đủ, không có hai class cùng thuộc tính.
 */
export function cx(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
