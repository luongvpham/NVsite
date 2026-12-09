import { resolveDesign, STYLE_PROFILES } from '@vsite/theme-engine';
import { LAB_THEMES } from './themes';
import type { StyleChoice, ThemeId } from './route';

/**
 * Style gốc + `data-vs-*` của một trang lab (WEBSITE-011, R7). Hai thứ này PHẢI đặt trên cùng một phần tử (recipe CSS
 * đọc cả hai).
 * - `none`: theme a/b như trước, không thuộc tính phong cách.
 * - có phong cách: bảng màu/phông/hình dạng của CHÍNH phong cách (`resolveDesign(profile)` không truyền màu shop) —
 *   để người review thấy đúng phong cách vsite soạn; ô Theme a/b không có tác dụng khi đang chọn phong cách.
 */
export function labDesign(style: StyleChoice, theme: ThemeId) {
  if (style === 'none') return resolveDesign(undefined, LAB_THEMES[theme]);
  return resolveDesign(STYLE_PROFILES[style]);
}
