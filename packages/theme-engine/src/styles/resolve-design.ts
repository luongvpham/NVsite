import { themeColorKeys, themeOptions, themeStyle, type ThemeTokens } from '../css-vars';
import { RECIPE_DIMENSIONS, type RecipeDimension } from './dimensions';
import type { StyleProfile } from './profile';

const COLOR_PATTERN = new RegExp(themeOptions.colorPattern);
const kebab = (key: string): string => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Gộp phong cách + token của shop thành style gốc và các `data-vs-*` (WEBSITE-011, #128). Thuần, isomorphic (#23), không ném lỗi.
 * - Không profile: `attrs` rỗng, `style = themeStyle(shopTokens)` (site cũ trông y như trước).
 * - Có profile: font/hình dạng/khoảng cách từ profile; chỉ màu hợp lệ của shop đè lên bảng màu profile; gốc đặt thêm
 *   `--vs-accent-ink` = `ink-on-background` (mực nút outline/underline của khối không nền, F2).
 * - Giá trị recipe ngoài tập đóng => giá trị đầu của tập (chuỗi lạ không thành thuộc tính).
 */
export function resolveDesign(
  profile: StyleProfile | undefined,
  shopTokens?: unknown,
): { style: Record<string, string>; attrs: Record<`data-vs-${string}`, string> } {
  if (!profile) return { style: themeStyle(shopTokens), attrs: {} };

  const colors: Record<string, string> = { ...profile.tokens.colors };
  const shopColors = isRecord(shopTokens) && isRecord(shopTokens.colors) ? shopTokens.colors : undefined;
  if (shopColors) {
    for (const key of themeColorKeys) {
      const value = Object.hasOwn(shopColors, key) ? shopColors[key] : undefined;
      if (typeof value === 'string' && COLOR_PATTERN.test(value)) colors[key] = value;
    }
  }
  const merged: ThemeTokens = { ...profile.tokens, colors };

  const recipe: unknown = profile.recipe;
  const attrs: Record<`data-vs-${string}`, string> = {};
  for (const dim of Object.keys(RECIPE_DIMENSIONS) as RecipeDimension[]) {
    const allowed: readonly string[] = RECIPE_DIMENSIONS[dim];
    const value = isRecord(recipe) && Object.hasOwn(recipe, dim) ? recipe[dim] : undefined;
    attrs[`data-vs-${kebab(dim)}`] = typeof value === 'string' && allowed.includes(value) ? value : (allowed[0] ?? '');
  }
  // F2: khối không `background` đọc mực accent ở gốc trang. Chỉ khi có phong cách: không phong cách thì không rule recipe nào đọc
  // `--vs-accent-ink`, gốc giữ nguyên `themeStyle` (R1).
  const style = themeStyle(merged);
  style['--vs-accent-ink'] = style['--vs-color-ink-on-background'] ?? '';
  return { style, attrs };
}
