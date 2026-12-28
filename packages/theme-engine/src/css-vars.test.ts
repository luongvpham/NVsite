import { describe, expect, it } from 'vitest';
import themeTokensConfig from '../../../config/theme-tokens.json';
import { contrast } from './color';
import {
  accentOnVar,
  accentTextOnVar,
  bodyFontVar,
  colorVar,
  frameColorVars,
  imageFrameColorVars,
  inkOnVar,
  mutedOnVar,
  onColorVar,
  defaultThemeVars,
  headingFontVar,
  radiusVar,
  sectionGapVar,
  shadowVar,
  themeColorKeys,
  themeStyle,
  tokensToCssVars,
} from './css-vars';

/**
 * Theme per-shop đi qua CSS variables (TOOLING-001 #1, #97): `config/theme-tokens.json` là MỘT nguồn tập giá trị cho phép
 * (FE + BE), file này ánh xạ chúng sang giá trị CSS. Hàm thuần, isomorphic (#23) — test chạy ở môi trường Node.
 */
const config = themeTokensConfig;
const defaults = config.defaults;

describe('môi trường', () => {
  it('chạy ở Node, không có window/document (isomorphic, #23)', () => {
    expect(typeof globalThis.window).toBe('undefined');
    expect(typeof globalThis.document).toBe('undefined');
  });
});

describe('tokensToCssVars — defaults của config', () => {
  const vars = tokensToCssVars(defaults);

  it('đủ biến: mỗi key màu của config (+ 4 biến on-*), font heading/body, scale, radius, shadow, section gap', () => {
    const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    const expected = [
      ...config.colorKeys.map((key) => `--vs-color-${kebab(key)}`),
      ...config.colorKeys.flatMap((key) => [
        `--vs-color-on-${kebab(key)}`,
        `--vs-color-muted-on-${kebab(key)}`,
        `--vs-color-accent-on-${kebab(key)}`,
        `--vs-color-accent-text-on-${kebab(key)}`,
        `--vs-color-ink-on-${kebab(key)}`,
      ]),
      '--vs-font-heading',
      '--vs-font-body',
      '--vs-font-scale',
      '--vs-radius',
      '--vs-shadow',
      '--vs-section-gap',
    ];
    expect(Object.keys(vars).sort()).toEqual(expected.sort());
  });

  it('màu giữ nguyên giá trị hex; camelCase → kebab-case (textMuted → --vs-color-text-muted)', () => {
    expect(vars['--vs-color-primary']).toBe(defaults.colors.primary);
    expect(vars['--vs-color-text-muted']).toBe(defaults.colors.textMuted);
    expect(vars['--vs-color-background']).toBe(defaults.colors.background);
  });

  it('font là danh sách font-family có tên đã trích dẫn + họ chữ dự phòng', () => {
    expect(vars['--vs-font-heading']).toBe("'Be Vietnam Pro', system-ui, sans-serif");
    expect(vars['--vs-font-body']).toBe("'Inter', system-ui, sans-serif");
  });

  it('defaultThemeVars chính là kết quả của defaults', () => {
    expect(defaultThemeVars).toEqual(vars);
  });
});

describe('ánh xạ phủ HẾT tập giá trị của config (thêm giá trị mới vào config mà quên ánh xạ → test đỏ)', () => {
  const only = (patch: Record<string, unknown>, section: 'typography' | 'shape' | 'spacing') => ({
    ...defaults,
    [section]: { ...defaults[section], ...patch },
  });

  it.each(config.radius)('radius %s', (radius) => {
    const value = tokensToCssVars(only({ radius }, 'shape'))['--vs-radius'];
    expect(value).toMatch(/^(0|\d+(\.\d+)?rem|9999px)$/);
  });

  it('mỗi radius cho một giá trị khác nhau', () => {
    const values = config.radius.map((radius) => tokensToCssVars(only({ radius }, 'shape'))['--vs-radius']);
    expect(new Set(values).size).toBe(config.radius.length);
  });

  it.each(config.shadow)('shadow %s', (shadow) => {
    const value = tokensToCssVars(only({ shadow }, 'shape'))['--vs-shadow'];
    expect(value === 'none' || value.startsWith('0 ')).toBe(true);
  });

  it('mỗi shadow cho một giá trị khác nhau', () => {
    const values = config.shadow.map((shadow) => tokensToCssVars(only({ shadow }, 'shape'))['--vs-shadow']);
    expect(new Set(values).size).toBe(config.shadow.length);
  });

  it.each(config.sectionGap)('sectionGap %s', (sectionGap) => {
    expect(tokensToCssVars(only({ sectionGap }, 'spacing'))['--vs-section-gap']).toMatch(/^\d+(\.\d+)?rem$/);
  });

  it('sectionGap tăng dần theo thứ tự sm < md < lg < xl', () => {
    const rem = (sectionGap: string) => parseFloat(tokensToCssVars(only({ sectionGap }, 'spacing'))['--vs-section-gap']);
    expect(rem('sm')).toBeLessThan(rem('md'));
    expect(rem('md')).toBeLessThan(rem('lg'));
    expect(rem('lg')).toBeLessThan(rem('xl'));
  });

  it.each(config.scale)('scale %s', (scale) => {
    expect(Number(tokensToCssVars(only({ scale }, 'typography'))['--vs-font-scale'])).toBeGreaterThan(0.5);
  });

  it('scale tăng dần: compact < comfortable < spacious', () => {
    const num = (scale: string) => Number(tokensToCssVars(only({ scale }, 'typography'))['--vs-font-scale']);
    expect(num('compact')).toBeLessThan(num('comfortable'));
    expect(num('comfortable')).toBeLessThan(num('spacious'));
  });

  it.each(config.fonts)('font %s', (headingFont) => {
    const value = tokensToCssVars(only({ headingFont }, 'typography'))['--vs-font-heading'];
    expect(value.startsWith(`'${headingFont}', `)).toBe(true);
  });

  it('font có chân (Playfair Display, Lora) dùng họ serif dự phòng, còn lại sans-serif', () => {
    const stack = (headingFont: string) => tokensToCssVars(only({ headingFont }, 'typography'))['--vs-font-heading'];
    expect(stack('Playfair Display')).toMatch(/serif$/);
    expect(stack('Lora')).toMatch(/serif$/);
    expect(stack('Lora')).toBe("'Lora', 'Times New Roman', serif");
    expect(stack('Roboto')).toMatch(/sans-serif$/);
  });
});

describe('tokensToCssVars — đầu vào sai/thiếu không ném lỗi, rơi về defaults từng phần', () => {
  it.each([[undefined], [null], ['xanh'], [42], [[]], [{}]])('đầu vào %j → đúng bộ mặc định', (input) => {
    expect(tokensToCssVars(input)).toEqual(defaultThemeVars);
  });

  it('màu sai pattern → dùng màu mặc định của key đó, key khác giữ nguyên', () => {
    const vars = tokensToCssVars({ colors: { primary: 'tím', secondary: '#123456' } });
    expect(vars['--vs-color-primary']).toBe(defaults.colors.primary);
    expect(vars['--vs-color-secondary']).toBe('#123456');
  });

  it('giá trị ngoài tập cho phép (radius/shadow/font/scale/gap) → mặc định', () => {
    const vars = tokensToCssVars({
      typography: { headingFont: 'Comic Sans', scale: 'huge' },
      shape: { radius: 'round', shadow: 'glow' },
      spacing: { sectionGap: 'xxl' },
    });
    expect(vars).toEqual(defaultThemeVars);
  });

  it('khoá lạ và phần dư bị bỏ qua', () => {
    expect(tokensToCssVars({ ...defaults, extra: { a: 1 }, colors: { ...defaults.colors, neon: '#ff00ff' } })).toEqual(defaultThemeVars);
  });

  it('KHÔNG cho chèn CSS: giá trị không qua whitelist không bao giờ xuất hiện trong kết quả', () => {
    const evil = '#fff;} body{display:none';
    const vars = tokensToCssVars({
      colors: { primary: evil },
      typography: { headingFont: "x'; background:url(//evil)" },
      shape: { radius: '0;position:fixed' },
    });
    const dump = JSON.stringify(vars);
    expect(dump).not.toContain('evil');
    expect(dump).not.toContain('display:none');
    expect(dump).not.toContain('position:fixed');
  });

  it('khoá nguy hiểm kiểu __proto__/constructor không làm hỏng và không rò rỉ', () => {
    const polluted = JSON.parse('{"colors":{"__proto__":{"primary":"#000000"}},"typography":{"constructor":"x"}}') as unknown;
    expect(tokensToCssVars(polluted)).toEqual(defaultThemeVars);
  });
});

describe('colorVar — Section.background là KEY màu, không phải mã hex', () => {
  it('key hợp lệ → var(--vs-color-<kebab>, <mặc định>)', () => {
    expect(colorVar('primary')).toBe(`var(--vs-color-primary, ${defaults.colors.primary})`);
    expect(colorVar('textMuted')).toBe(`var(--vs-color-text-muted, ${defaults.colors.textMuted})`);
  });

  it('key lạ / key cũ của theme tĩnh (muted, foreground) / thiếu → rơi về background', () => {
    const background = `var(--vs-color-background, ${defaults.colors.background})`;
    for (const key of ['muted', 'foreground', 'x', '', undefined, '__proto__', 'constructor']) {
      expect(colorVar(key), String(key)).toBe(background);
    }
  });

  it('themeColorKeys đúng bằng colorKeys của config', () => {
    expect(themeColorKeys).toEqual(config.colorKeys);
  });
});

describe('hằng var cho component', () => {
  it('có giá trị dự phòng = mặc định, để component vẫn đẹp khi chưa ai đặt biến (SSR, test, Storybook)', () => {
    expect(radiusVar).toBe(`var(--vs-radius, ${defaultThemeVars['--vs-radius']})`);
    expect(shadowVar).toBe(`var(--vs-shadow, ${defaultThemeVars['--vs-shadow']})`);
    expect(sectionGapVar).toBe(`var(--vs-section-gap, ${defaultThemeVars['--vs-section-gap']})`);
    expect(headingFontVar).toBe(`var(--vs-font-heading, ${defaultThemeVars['--vs-font-heading']})`);
    expect(bodyFontVar).toBe(`var(--vs-font-body, ${defaultThemeVars['--vs-font-body']})`);
  });
});

describe('themeStyle — style gốc của khung chứa trang (canvas ở portal, site ở apps/web)', () => {
  it('gồm mọi biến + kiểu nền dựa trên biến (chữ, nền, font body, cỡ chữ theo scale)', () => {
    const style = themeStyle(defaults);
    expect(style['--vs-color-primary']).toBe(defaults.colors.primary);
    expect(style.color).toBe('var(--vs-color-text)');
    expect(style.backgroundColor).toBe('var(--vs-color-background)');
    expect(style.fontFamily).toBe('var(--vs-font-body)');
    expect(style.fontSize).toBe('calc(1rem * var(--vs-font-scale))');
  });

  it('đổi theme → đổi biến', () => {
    const style = themeStyle({ ...defaults, colors: { ...defaults.colors, primary: '#112233' } });
    expect(style['--vs-color-primary']).toBe('#112233');
  });
});

/**
 * Màu chữ theo nền (WEBSITE-011 T3, #129). Mỗi key màu `k` có 4 biến tính sẵn ở gốc trang, `BlockShell` nền `k` đọc lại:
 * `--vs-color-on-{k}` (chữ), `--vs-color-muted-on-{k}` (chữ phụ), `--vs-color-accent-on-{k}` (nền nút solid),
 * `--vs-color-accent-text-on-{k}` (chữ nút). Tên chữ phụ là `muted-on-{k}` chứ không `on-{k}-muted`: với key `text` và
 * `textMuted`, `on-text-muted` sẽ trùng tên giữa "chữ phụ trên nền text" và "chữ trên nền textMuted".
 */
/** Key nền "đậm/màu": nút solid và chữ nút được suy (R3). Key sáng (`background`, `surface`, `border`) giữ fallback cũ (R1). */
const DARK_KEYS = ['primary', 'secondary', 'text', 'textMuted'] as const;
const LIGHT_KEYS = ['background', 'surface', 'border'] as const;

describe('tokensToCssVars — biến on-* (#129)', () => {
  const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const HEX = /^#[0-9a-fA-F]{6}$/;
  const palettes: [string, unknown][] = [
    ['defaults', defaults],
    ['primary sát nền', { colors: { ...defaults.colors, primary: '#f4f0ff' } }],
    ['text sai tông', { colors: { ...defaults.colors, text: '#dddddd', textMuted: '#eeeeee' } }],
    ['nền tối', { colors: { ...defaults.colors, background: '#111111', surface: '#222222', text: '#f5f5f5', textMuted: '#bbbbbb' } }],
  ];

  it.each(palettes)('%s: mọi key màu có on-{key} và muted-on-{key} đạt ≥ 4.5 so với nền', (_name, tokens) => {
    const vars = tokensToCssVars(tokens);
    for (const key of config.colorKeys) {
      const k = kebab(key);
      const bg = vars[`--vs-color-${k}`] ?? '';
      const on = vars[`--vs-color-on-${k}`] ?? '';
      const muted = vars[`--vs-color-muted-on-${k}`] ?? '';
      expect(on, `on-${k}`).toMatch(HEX);
      expect(muted, `muted-on-${k}`).toMatch(HEX);
      expect(contrast(on, bg), `on-${k}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(muted, bg), `muted-on-${k}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(palettes)('%s: khung nền đậm/màu (primary, secondary, text, textMuted): chữ nút luôn ≥ 4.5 so với nút', (_name, tokens) => {
    const vars = tokensToCssVars(tokens);
    for (const key of DARK_KEYS) {
      const k = kebab(key);
      expect(contrast(vars[`--vs-color-accent-text-on-${k}`] ?? '', vars[`--vs-color-accent-on-${k}`] ?? ''), k).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('R1: theme mặc định trên nền sáng giữ đúng màu cũ (chữ = text, chữ phụ = textMuted, nút primary chữ background)', () => {
    const vars = tokensToCssVars(defaults);
    for (const k of ['background', 'surface']) {
      expect(vars[`--vs-color-on-${k}`], k).toBe(defaults.colors.text);
      expect(vars[`--vs-color-muted-on-${k}`], k).toBe(defaults.colors.textMuted);
      expect(vars[`--vs-color-accent-on-${k}`], k).toBe(defaults.colors.primary);
      expect(vars[`--vs-color-accent-text-on-${k}`], k).toBe(defaults.colors.background);
    }
  });

  it('R3: nền primary/secondary ⇒ nút solid = màu on-*, chữ nút = màu nền', () => {
    const vars = tokensToCssVars(defaults);
    for (const k of ['primary', 'secondary']) {
      expect(vars[`--vs-color-accent-on-${k}`], k).toBe(vars[`--vs-color-on-${k}`]);
      expect(vars[`--vs-color-accent-text-on-${k}`], k).toBe(vars[`--vs-color-${k}`]);
    }
  });

  it('chữ trên nền primary mặc định đọc được (text #111827 trên #7c3aed không đạt ⇒ màu khác)', () => {
    const vars = tokensToCssVars(defaults);
    expect(vars['--vs-color-on-primary']).not.toBe(defaults.colors.text);
  });
});

describe('var on-* cho component (#129)', () => {
  it('có giá trị dự phòng = biến của theme mặc định', () => {
    expect(onColorVar('primary')).toBe(`var(--vs-color-on-primary, ${defaultThemeVars['--vs-color-on-primary']})`);
    expect(mutedOnVar('textMuted')).toBe(`var(--vs-color-muted-on-text-muted, ${defaultThemeVars['--vs-color-muted-on-text-muted']})`);
    expect(accentOnVar('surface')).toBe(`var(--vs-color-accent-on-surface, ${defaultThemeVars['--vs-color-accent-on-surface']})`);
    expect(accentTextOnVar('surface')).toBe(
      `var(--vs-color-accent-text-on-surface, ${defaultThemeVars['--vs-color-accent-text-on-surface']})`,
    );
  });

  it('key lạ ⇒ rơi về background (giống colorVar)', () => {
    expect(onColorVar('muted')).toBe(onColorVar('background'));
    expect(accentOnVar('__proto__')).toBe(accentOnVar('background'));
  });

  it('frameColorVars(key) đặt đủ bộ 5 biến cục bộ của khung; mực accent = ink-on-{key} (F2)', () => {
    for (const key of themeColorKeys) {
      expect(frameColorVars(key), key).toEqual({
        '--vs-color-text': onColorVar(key),
        '--vs-color-text-muted': mutedOnVar(key),
        '--vs-accent': accentOnVar(key),
        '--vs-on-accent': accentTextOnVar(key),
        '--vs-accent-ink': inkOnVar(key),
      });
    }
    expect(inkOnVar('surface')).toBe(`var(--vs-color-ink-on-surface, ${defaultThemeVars['--vs-color-ink-on-surface']})`);
  });

  it('imageFrameColorVars: khung trên ảnh tối — cùng bộ khoá; chữ + mực accent trắng; nút solid giữ primary/background (R1)', () => {
    const v = imageFrameColorVars();
    expect(Object.keys(v).sort()).toEqual(Object.keys(frameColorVars('primary')).sort());
    expect(v['--vs-color-text']).toBe('#ffffff');
    expect(v['--vs-accent-ink']).toBe('#ffffff');
    // Không phong cách: nút solid = đúng fallback cũ của Button (primary, chữ background).
    expect(v['--vs-accent']).toBe(colorVar('primary'));
    expect(v['--vs-on-accent']).toBe(colorVar('background'));
  });
});

/**
 * S1 review F1 (R1 chặt): khung nền SÁNG (`background`, `surface`, `border` — và mọi `Card`, khung `surface`) giữ nút solid
 * y như ngoài khung: nền = primary, chữ = màu `background` (đúng fallback `Button` khi không khung nào đặt biến). Không thì
 * cùng một trang có nút primary (khối không nền) cạnh nút #111827 (khối nền surface) khi primary của shop < 3:1 so với nền.
 * R5: màu shop tự chọn được phép < 3:1 trên nền sáng — vsite không đổi màu nút của shop ở khung sáng; phong cách do vsite
 * soạn thì đạt ≥ 3 (test profile ở `resolve-design.test.ts`).
 */
describe('F1 — khung nền sáng: nút solid = đúng fallback ngoài khung (R1)', () => {
  const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  // teal, cam, xanh lá, vàng, xanh trời, hồng: đều < 3:1 trên nền trắng.
  const SHOP_PRIMARIES = ['#14b8a6', '#f97316', '#22c55e', '#eab308', '#0ea5e9', '#ec4899', defaults.colors.primary];

  it.each(SHOP_PRIMARIES)('primary %s: accent-on-{background,surface,border} = primary, chữ nút = background', (primary) => {
    const vars = tokensToCssVars({ ...defaults, colors: { ...defaults.colors, primary } });
    for (const key of LIGHT_KEYS) {
      expect(vars[`--vs-color-accent-on-${kebab(key)}`], key).toBe(primary);
      expect(vars[`--vs-color-accent-text-on-${kebab(key)}`], key).toBe(defaults.colors.background);
    }
  });

  it('khung nền đậm/màu vẫn suy nút (R3): nền primary ⇒ nút = on-primary', () => {
    const vars = tokensToCssVars({ ...defaults, colors: { ...defaults.colors, primary: '#14b8a6' } });
    expect(vars['--vs-color-accent-on-primary']).toBe(vars['--vs-color-on-primary']);
    expect(vars['--vs-color-accent-text-on-primary']).toBe('#14b8a6');
  });
});

/** S1 review F2: mực accent (chữ/viền nút outline/underline) đạt 4.5 trên mọi key nền, mọi primary. */
describe('F2 — ink-on-{key} ≥ 4.5', () => {
  const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const rand = (() => {
    let a = 2011;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  const hex2 = (n: number) => n.toString(16).padStart(2, '0');
  const primaries = Array.from({ length: 500 }, () => `#${hex2(Math.floor(rand() * 256))}${hex2(Math.floor(rand() * 256))}${hex2(Math.floor(rand() * 256))}`);

  it('500 primary ngẫu nhiên (seed cố định) × 7 key của bảng màu mặc định', () => {
    const fails: string[] = [];
    for (const primary of primaries) {
      const vars = tokensToCssVars({ ...defaults, colors: { ...defaults.colors, primary } });
      for (const key of config.colorKeys) {
        const k = kebab(key);
        const ink = vars[`--vs-color-ink-on-${k}`] ?? '';
        if (!/^#[0-9a-fA-F]{6}$/.test(ink) || contrast(ink, vars[`--vs-color-${k}`] ?? '') < 4.5) fails.push(`${primary}/${k}→${ink}`);
      }
    }
    expect(fails).toEqual([]);
  });

  it('primary vốn đạt 4.5 trên nền ⇒ mực = primary', () => {
    const vars = tokensToCssVars(defaults);
    expect(vars['--vs-color-ink-on-background']).toBe(defaults.colors.primary);
  });
});
