import themeTokensConfig from '../../../config/theme-tokens.json';
import { contrast, inkOn, onColor, onMuted } from './color';

/**
 * Theme per-shop → CSS variables (TOOLING-001 #1, #97, `05` §3). `config/theme-tokens.json` là MỘT nguồn tập giá trị
 * cho phép (FE + BE đọc cùng file); file này ánh xạ chúng sang giá trị CSS.
 *
 * Hàm thuần, isomorphic (#23): không `window`/`document`, dùng được ở canvas editor (portal) lẫn SSR (`apps/web`).
 * **Chỉ whitelist**: mọi giá trị đi vào CSS phải nằm trong tập của config (màu qua `colorPattern`) — chuỗi lạ không
 * bao giờ xuất hiện trong kết quả, nên không thể chèn CSS qua `tokens`.
 */
export interface ThemeTokens {
  schemaVersion: number;
  colors: Record<string, string>;
  typography: { headingFont: string; bodyFont: string; scale: string };
  shape: { radius: string; shadow: string };
  spacing: { sectionGap: string };
}

/** Biến màu sinh theo `colorKeys` của config (mở); các biến còn lại cố định nên kiểu là `string` chứ không `string | undefined`. */
export interface ThemeVars {
  [name: `--vs-color-${string}`]: string;
  '--vs-font-heading': string;
  '--vs-font-body': string;
  '--vs-font-scale': string;
  '--vs-radius': string;
  '--vs-shadow': string;
  '--vs-section-gap': string;
}
type FixedVarName = Exclude<keyof ThemeVars, `--vs-color-${string}`>;

interface ThemeConfig {
  colorKeys: readonly string[];
  colorPattern: string;
  fonts: readonly string[];
  scale: readonly string[];
  radius: readonly string[];
  shadow: readonly string[];
  sectionGap: readonly string[];
  defaults: ThemeTokens;
}

const config = themeTokensConfig as unknown as ThemeConfig;
const defaults = config.defaults;
const COLOR_PATTERN = new RegExp(config.colorPattern);

/** Các key màu của theme (`primary`, `secondary`, … `textMuted`) — Inspector liệt kê, Section.background tham chiếu. */
export const themeColorKeys: readonly string[] = config.colorKeys;

/**
 * Tập giá trị cho phép của từng token (cùng nguồn `config/theme-tokens.json` với BE) — Theme panel dựng control từ đây,
 * không viết tay danh sách thứ hai (#24-tinh thần: một nguồn).
 */
export const themeOptions = {
  colorKeys: config.colorKeys,
  colorPattern: config.colorPattern,
  fonts: config.fonts,
  scale: config.scale,
  radius: config.radius,
  shadow: config.shadow,
  sectionGap: config.sectionGap,
} as const;

const kebab = (key: string): string => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

// ── Bảng ánh xạ giá trị của config → giá trị CSS. Thiếu một giá trị là test `css-vars.test.ts` đỏ. ──
const RADIUS: Record<string, string> = { none: '0', sm: '0.25rem', md: '0.5rem', lg: '1rem', full: '9999px' };
const SHADOW: Record<string, string> = {
  none: 'none',
  soft: '0 1px 3px rgb(0 0 0 / 0.08)',
  medium: '0 4px 12px rgb(0 0 0 / 0.12)',
  strong: '0 10px 30px rgb(0 0 0 / 0.2)',
};
const SECTION_GAP: Record<string, string> = { sm: '1.5rem', md: '3rem', lg: '4rem', xl: '6rem' };
const FONT_SCALE: Record<string, string> = { compact: '0.9375', comfortable: '1', spacious: '1.0625' };
const SERIF_FONTS = new Set(['Playfair Display', 'Lora']);

const fontStack = (name: string): string => `'${name}', ${SERIF_FONTS.has(name) ? "'Times New Roman', serif" : 'system-ui, sans-serif'}`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Đọc khoá CỦA CHÍNH object (không đi lên prototype — `__proto__`/`constructor` không lọt vào). */
const own = (value: unknown, key: string): unknown => (isRecord(value) && Object.hasOwn(value, key) ? value[key] : undefined);

const oneOf = (allowed: readonly string[], value: unknown, fallback: string): string =>
  typeof value === 'string' && allowed.includes(value) ? value : fallback;

const lookup = (table: Record<string, string>, key: string, fallbackKey: string): string =>
  table[key] ?? table[fallbackKey] ?? '';

/**
 * Bộ biến CSS đầy đủ của một theme. Đầu vào sai/thiếu (chưa nạp, đang gõ dở, hỏng) **không ném lỗi**: từng phần sai rơi về
 * giá trị mặc định của chính nó, nên kết quả luôn đủ bộ và deterministic.
 */
export function tokensToCssVars(tokens?: unknown): ThemeVars {
  const colors = own(tokens, 'colors');
  const typography = own(tokens, 'typography');
  const shape = own(tokens, 'shape');
  const spacing = own(tokens, 'spacing');

  const palette: Record<string, string> = {};
  const colorVars: Record<`--vs-color-${string}`, string> = {};
  for (const key of config.colorKeys) {
    const value = own(colors, key);
    palette[key] = typeof value === 'string' && COLOR_PATTERN.test(value) ? value : (defaults.colors[key] ?? '');
    colorVars[`--vs-color-${kebab(key)}`] = palette[key];
  }

  return {
    ...colorVars,
    ...onColorVars(palette),
    '--vs-font-heading': fontStack(oneOf(config.fonts, own(typography, 'headingFont'), defaults.typography.headingFont)),
    '--vs-font-body': fontStack(oneOf(config.fonts, own(typography, 'bodyFont'), defaults.typography.bodyFont)),
    '--vs-font-scale': lookup(FONT_SCALE, oneOf(config.scale, own(typography, 'scale'), defaults.typography.scale), defaults.typography.scale),
    '--vs-radius': lookup(RADIUS, oneOf(config.radius, own(shape, 'radius'), defaults.shape.radius), defaults.shape.radius),
    '--vs-shadow': lookup(SHADOW, oneOf(config.shadow, own(shape, 'shadow'), defaults.shape.shadow), defaults.shape.shadow),
    '--vs-section-gap': lookup(
      SECTION_GAP,
      oneOf(config.sectionGap, own(spacing, 'sectionGap'), defaults.spacing.sectionGap),
      defaults.spacing.sectionGap,
    ),
  };
}

/** Nút solid phải tách khỏi nền ≥ 3:1 (WCAG 1.4.11, thành phần giao diện). */
const ACCENT_MIN = 3;

/**
 * Key nền SÁNG (S1 review F1, R1 chặt): khung nền này (và mọi `Card` — khung `surface`) giữ nút solid y như ngoài khung —
 * nền `primary`, chữ `background` (đúng fallback của `Button`). Không suy theo tương phản: primary shop < 3:1 trên nền trắng
 * mà suy thì cùng một trang có nút primary (khối không nền) cạnh nút màu chữ (khối nền surface). R5: màu shop tự chọn được
 * phép < 3:1 ở đây; phong cách do vsite soạn thì đạt (test profile).
 */
const LIGHT_FRAME_KEYS: ReadonlySet<string> = new Set(['background', 'surface', 'border']);

/**
 * Màu chữ theo nền (#129). Với mỗi key màu `k` (mọi key `BlockShell.background` nhận), tính sẵn ở gốc trang:
 * - `--vs-color-on-{k}`: chữ — `text` nếu đạt 4.5 trên nền `k`, rồi `background`, rồi tự suy (`onColor`);
 * - `--vs-color-muted-on-{k}`: chữ phụ — `textMuted` nếu đạt, không thì nhạt dần từ chữ chính (`onMuted`);
 * - `--vs-color-accent-on-{k}` / `--vs-color-accent-text-on-{k}`: nền / chữ của nút solid. Key sáng (`background`,
 *   `surface`, `border`) ⇒ luôn `primary` / `background`, y như ngoài khung (R1, F1). Key đậm/màu (`primary`, `secondary`,
 *   `text`, `textMuted`): nền `primary`/`secondary` (R3) hoặc `primary` dưới 3:1 so với nền ⇒ nút = màu chữ `on-{k}`, chữ
 *   nút = màu nền; còn lại nút giữ `primary`, chữ nút ưu tiên `background`, không đạt 4.5 thì tự suy;
 * - `--vs-color-ink-on-{k}`: mực accent — primary vẽ làm chữ/viền thẳng trên nền `k` (nút outline/underline của recipe):
 *   primary nếu đạt 4.5, không thì dịch độ sáng OKLCH đến khi đạt, cuối cùng `on-{k}` (`inkOn`, F2).
 * Ưu tiên màu shop đã chọn khi nó vốn đọc được ⇒ khối nền sáng của site cũ giữ nguyên màu (R1). Tên chữ phụ là
 * `muted-on-{k}` (không `on-{k}-muted`): key `text` + `textMuted` sẽ trùng tên `on-text-muted`.
 */
function onColorVars(palette: Record<string, string>): Record<`--vs-color-${string}`, string> {
  const { primary = '', background = '', text = '', textMuted = '' } = palette;
  const onPrimary = onColor(primary, [background, text]);
  const out: Record<`--vs-color-${string}`, string> = {};
  for (const key of config.colorKeys) {
    const k = kebab(key);
    const bg = palette[key] ?? '';
    const on = onColor(bg, [text, background]);
    out[`--vs-color-on-${k}`] = on;
    out[`--vs-color-muted-on-${k}`] = onMuted(bg, [textMuted], on);
    if (LIGHT_FRAME_KEYS.has(key)) {
      out[`--vs-color-accent-on-${k}`] = primary;
      out[`--vs-color-accent-text-on-${k}`] = background;
    } else {
      const ownAccent = key === 'primary' || key === 'secondary' || contrast(primary, bg) < ACCENT_MIN;
      out[`--vs-color-accent-on-${k}`] = ownAccent ? on : primary;
      out[`--vs-color-accent-text-on-${k}`] = ownAccent ? bg : onPrimary;
    }
    out[`--vs-color-ink-on-${k}`] = inkOn(primary, bg, on);
  }
  return out;
}

/** Bộ biến của theme mặc định (`defaults` trong config). */
export const defaultThemeVars: ThemeVars = tokensToCssVars(defaults);

/** `var(--vs-color-<key>, <màu mặc định>)`. Key lạ/thiếu (kể cả key cũ của theme tĩnh: `muted`, `foreground`) → `background`. */
export function colorVar(key?: string, fallbackKey = 'background'): string {
  const resolved = typeof key === 'string' && config.colorKeys.includes(key) ? key : fallbackKey;
  return `var(--vs-color-${kebab(resolved)}, ${defaults.colors[resolved] ?? ''})`;
}

const derivedVar =
  (prefix: string) =>
  (key?: string): string => {
    const resolved = typeof key === 'string' && config.colorKeys.includes(key) ? key : 'background';
    const name = `--vs-color-${prefix}${kebab(resolved)}` as const;
    return `var(${name}, ${defaultThemeVars[name] ?? ''})`;
  };

/** `var(--vs-color-on-<key>, …)` — chữ trên nền key (#129). Key lạ ⇒ `background`. */
export const onColorVar = derivedVar('on-');
/** `var(--vs-color-muted-on-<key>, …)` — chữ phụ trên nền key. */
export const mutedOnVar = derivedVar('muted-on-');
/** `var(--vs-color-accent-on-<key>, …)` — nền nút solid trong khung nền key. */
export const accentOnVar = derivedVar('accent-on-');
/** `var(--vs-color-accent-text-on-<key>, …)` — chữ nút solid trong khung nền key. */
export const accentTextOnVar = derivedVar('accent-text-on-');
/** `var(--vs-color-ink-on-<key>, …)` — mực accent (chữ/viền nút outline/underline) trên nền key (F2). */
export const inkOnVar = derivedVar('ink-on-');

/**
 * Bộ biến màu cục bộ của một khung nền `key` (#129): chữ, chữ phụ, nền nút solid, chữ nút, và mực accent (`--vs-accent-ink`:
 * màu accent khi vẽ làm CHỮ/VIỀN trên nền khung — nút outline/underline của recipe `button`) = `ink-on-{key}`, đạt 4.5 (F2).
 * Không phong cách thì không rule nào đọc mực ⇒ không đổi gì (R1).
 * Đặt lại ĐỦ bộ, không phụ thuộc khung cha (R4) — chỉ đọc biến `on-*` tính sẵn ở gốc trang, không bao giờ đọc lại biến mình
 * đang đè (không vòng `var()`).
 */
export function frameColorVars(key?: string): Record<string, string> {
  return {
    '--vs-color-text': onColorVar(key),
    '--vs-color-text-muted': mutedOnVar(key),
    '--vs-accent': accentOnVar(key),
    '--vs-on-accent': accentTextOnVar(key),
    '--vs-accent-ink': inkOnVar(key),
  };
}

/**
 * Bộ biến màu của khung trên ảnh/nền tối có lớp phủ (Hero01, dải ảnh CtaBand02): cùng bộ khoá với `frameColorVars`.
 * Chữ trắng (lớp phủ giữ chữ trắng ≥ 4.5, WEBSITE-010 R8). Mực accent trắng: nút outline/underline vẽ chữ/viền thẳng lên ảnh
 * nên không được lấy màu primary (tối trên ảnh tối). Nút solid là mảng màu đặc nên giữ primary, chữ `background` — đúng
 * fallback cũ của `Button`, không phong cách thì y như trước (R1). Đặt lại đủ bộ, không kế thừa khung nền màu bên ngoài (R4).
 */
export function imageFrameColorVars(): Record<string, string> {
  return {
    '--vs-color-text': '#ffffff',
    '--vs-color-text-muted': 'rgb(255 255 255 / 0.85)',
    '--vs-accent': colorVar('primary'),
    '--vs-on-accent': colorVar('background'),
    '--vs-accent-ink': '#ffffff',
  };
}

// Hằng var cho component: giá trị dự phòng = mặc định nên component vẫn đúng khi chưa ai đặt biến (SSR, test, Storybook).
const withFallback = (name: FixedVarName): string => `var(${name}, ${defaultThemeVars[name]})`;
export const radiusVar = withFallback('--vs-radius');
export const shadowVar = withFallback('--vs-shadow');
export const sectionGapVar = withFallback('--vs-section-gap');
export const headingFontVar = withFallback('--vs-font-heading');
export const bodyFontVar = withFallback('--vs-font-body');

/**
 * Style gốc của khung chứa trang (canvas ở portal; site ở `apps/web`): mọi biến của theme + nền/chữ/font/cỡ chữ dựa trên
 * biến. Trả `Record<string, string>` (không phụ thuộc React) — nơi dùng ép sang `CSSProperties`.
 */
export function themeStyle(tokens?: unknown): Record<string, string> {
  return {
    ...tokensToCssVars(tokens),
    color: 'var(--vs-color-text)',
    backgroundColor: 'var(--vs-color-background)',
    fontFamily: 'var(--vs-font-body)',
    fontSize: 'calc(1rem * var(--vs-font-scale))',
  };
}
