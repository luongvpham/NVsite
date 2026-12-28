import { describe, expect, it } from 'vitest';
import themeTokensConfig from '../../../../config/theme-tokens.json';
import { contrast } from '../color';
import { themeColorKeys, themeStyle } from '../css-vars';
import { RECIPE_DIMENSIONS, STYLE_PROFILES, resolveDesign, type StyleProfile } from './index';

const profiles = Object.values(STYLE_PROFILES);
const elegant = STYLE_PROFILES.elegant;
const modern = STYLE_PROFILES.modern;
const dims = Object.keys(RECIPE_DIMENSIONS) as (keyof typeof RECIPE_DIMENSIONS)[];

describe('resolveDesign', () => {
  it('không profile => attrs rỗng, style = themeStyle(shopTokens) (R1)', () => {
    const shop = { colors: { primary: '#112233' }, typography: { headingFont: 'Lora' } };
    expect(resolveDesign(undefined, shop)).toEqual({ style: themeStyle(shop), attrs: {} });
    expect(resolveDesign(undefined)).toEqual({ style: themeStyle(undefined), attrs: {} });
  });

  it('có profile => mỗi chiều recipe thành một data-vs-*', () => {
    const { attrs } = resolveDesign(elegant);
    expect(Object.keys(attrs)).toHaveLength(dims.length);
    expect(attrs['data-vs-heading-weight']).toBe(elegant.recipe.headingWeight);
    expect(attrs['data-vs-button']).toBe(elegant.recipe.button);
  });

  it('mọi giá trị recipe của mọi profile thuộc RECIPE_DIMENSIONS', () => {
    for (const p of profiles) {
      for (const d of dims) {
        expect(RECIPE_DIMENSIONS[d] as readonly string[], `${p.id}.${d}`).toContain(p.recipe[d]);
      }
    }
  });

  it('mọi giá trị tokens của profile nằm trong tập của config (không rơi về mặc định)', () => {
    const c = themeTokensConfig;
    for (const p of profiles) {
      const t = p.tokens;
      expect(c.fonts).toContain(t.typography.headingFont);
      expect(c.fonts).toContain(t.typography.bodyFont);
      expect(c.scale).toContain(t.typography.scale);
      expect(c.radius).toContain(t.shape.radius);
      expect(c.shadow).toContain(t.shape.shadow);
      expect(c.sectionGap).toContain(t.spacing.sectionGap);
      for (const k of c.colorKeys) expect(t.colors[k], `${p.id}.${k}`).toMatch(new RegExp(c.colorPattern));
      // Chưa nạp weight 300 cho Playfair/Lora
      if (['Playfair Display', 'Lora'].includes(t.typography.headingFont)) {
        expect(p.recipe.headingWeight, p.id).not.toBe('light');
      }
      expect(p.status.state).toBe('draft');
    }
  });

  it('giá trị recipe lạ => giá trị đầu của tập', () => {
    const bad = { ...elegant, recipe: { ...elegant.recipe, button: 'neon', card: '<script>', density: 42 } } as unknown as StyleProfile;
    const { attrs } = resolveDesign(bad);
    expect(attrs['data-vs-button']).toBe(RECIPE_DIMENSIONS.button[0]);
    expect(attrs['data-vs-card']).toBe(RECIPE_DIMENSIONS.card[0]);
    expect(attrs['data-vs-density']).toBe(RECIPE_DIMENSIONS.density[0]);
    expect(attrs['data-vs-media']).toBe(elegant.recipe.media);
  });

  it('recipe thiếu hẳn => vẫn đủ attrs, không ném', () => {
    const bad = { ...elegant, recipe: undefined } as unknown as StyleProfile;
    expect(Object.keys(resolveDesign(bad).attrs)).toHaveLength(dims.length);
  });

  it('màu shop hợp lệ đè bảng màu profile; màu sai giữ màu profile', () => {
    const { style } = resolveDesign(elegant, { colors: { primary: '#123456', secondary: 'red', surface: 'javascript:1' } });
    expect(style['--vs-color-primary']).toBe('#123456');
    expect(style['--vs-color-secondary']).toBe(elegant.tokens.colors.secondary);
    expect(style['--vs-color-surface']).toBe(elegant.tokens.colors.surface);
    expect(style['--vs-color-background']).toBe(elegant.tokens.colors.background);
  });

  it('font/hình dạng lấy từ profile', () => {
    const { style } = resolveDesign(modern, { typography: { headingFont: 'Lora' } });
    expect(style).toEqual(resolveDesign(modern).style);
    expect(style['--vs-font-heading']).toContain(modern.tokens.typography.headingFont);
  });

  it('shopTokens rác không ném', () => {
    for (const junk of [null, 5, 'x', [], { colors: 7 }]) {
      expect(() => resolveDesign(elegant, junk)).not.toThrow();
      expect(resolveDesign(elegant, junk).style['--vs-color-primary']).toBe(elegant.tokens.colors.primary);
    }
  });

  it('deterministic', () => {
    const shop = { colors: { primary: '#123456' } };
    expect(resolveDesign(modern, shop)).toEqual(resolveDesign(modern, shop));
  });

  it('elegant và modern khác nhau ở >= 6 chiều', () => {
    const diff = dims.filter((d) => elegant.recipe[d] !== modern.recipe[d]);
    expect(diff.length).toBeGreaterThanOrEqual(6);
  });
});

/**
 * #129, R3, R5: phong cách do vsite soạn phải đạt AA trên MỌI key nền mà `BlockShell.background` nhận (`asBackground` =
 * toàn bộ `themeColorKeys`, kể cả `border`/`text`/`textMuted`). Ngưỡng không được hạ.
 */
describe('resolveDesign — tương phản của từng profile × từng key nền (#129)', () => {
  const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const cases = profiles.flatMap((p) => themeColorKeys.map((key) => [p.id, key] as const));

  it.each(cases)('%s × nền %s: chữ ≥ 4.5, chữ phụ ≥ 4.5, nút solid/nền ≥ 3, chữ nút/nút ≥ 4.5', (id, key) => {
    const { style } = resolveDesign(STYLE_PROFILES[id]);
    const k = kebab(key);
    const bg = style[`--vs-color-${k}`] ?? '';
    const accent = style[`--vs-color-accent-on-${k}`] ?? '';
    for (const name of ['', 'on-', 'muted-on-', 'accent-on-', 'accent-text-on-']) {
      expect(style[`--vs-color-${name}${k}`], `${name}${k}`).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
    expect(contrast(style[`--vs-color-on-${k}`] ?? '', bg), 'chữ').toBeGreaterThanOrEqual(4.5);
    expect(contrast(style[`--vs-color-muted-on-${k}`] ?? '', bg), 'chữ phụ').toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, bg), 'nút solid so với nền').toBeGreaterThanOrEqual(3);
    expect(contrast(style[`--vs-color-accent-text-on-${k}`] ?? '', accent), 'chữ nút so với nút').toBeGreaterThanOrEqual(4.5);
  });

  it('R5: shop chọn primary sát màu nền ⇒ chữ vẫn ≥ 4.5 trên mọi nền', () => {
    for (const p of profiles) {
      const bgHex = p.tokens.colors.background;
      const { style } = resolveDesign(p, { colors: { primary: bgHex } });
      for (const key of themeColorKeys) {
        const k = kebab(key);
        expect(contrast(style[`--vs-color-on-${k}`] ?? '', style[`--vs-color-${k}`] ?? ''), `${p.id}.${k}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(style[`--vs-color-muted-on-${k}`] ?? '', style[`--vs-color-${k}`] ?? ''), `${p.id}.${k}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

/**
 * S1 review F2: nút outline/underline của recipe vẽ chữ/viền bằng mực accent (`--vs-accent-ink`) thẳng lên nền khung. Với mọi
 * phong cách có `button` ∈ {outline, underline}, mực trên mọi key nền phải ≥ 4.5. Khối không `background` đọc mực ở gốc trang
 * (`resolveDesign` đặt = ink-on-background); không phong cách thì gốc không có biến này (R1, test đầu của file).
 */
describe('resolveDesign — mực accent của nút outline/underline (F2)', () => {
  const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const cases = profiles.flatMap((p) => themeColorKeys.map((key) => [p.id, key] as const));

  it.each(cases)('%s × nền %s: recipe outline/underline ⇒ mực ≥ 4.5', (id, key) => {
    const p = STYLE_PROFILES[id];
    const { style } = resolveDesign(p);
    const k = kebab(key);
    const ink = style[`--vs-color-ink-on-${k}`] ?? '';
    expect(ink).toMatch(/^#[0-9a-fA-F]{6}$/);
    if (p.recipe.button === 'outline' || p.recipe.button === 'underline') {
      expect(contrast(ink, style[`--vs-color-${k}`] ?? '')).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('có profile ⇒ gốc trang đặt --vs-accent-ink = ink-on-background (khối không nền cũng đạt)', () => {
    for (const p of profiles) {
      for (const shop of [undefined, { colors: { primary: '#14b8a6' } }]) {
        const { style } = resolveDesign(p, shop);
        expect(style['--vs-accent-ink'], p.id).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(style['--vs-accent-ink'], p.id).toBe(style['--vs-color-ink-on-background']);
      }
    }
  });

  it('không profile ⇒ gốc trang KHÔNG có --vs-accent-ink (R1)', () => {
    expect(resolveDesign(undefined).style['--vs-accent-ink']).toBeUndefined();
    expect(themeStyle(undefined)['--vs-accent-ink']).toBeUndefined();
  });
});
