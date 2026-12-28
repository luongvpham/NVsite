/**
 * Màu chữ theo nền (WEBSITE-011 T3, #129): hex ⇄ OKLCH, độ sáng tương đối và tương phản theo WCAG 2.x, chọn màu chữ
 * đạt AA (≥ 4.5:1) cho một màu nền bất kỳ.
 *
 * Hàm thuần, isomorphic (#23): không `window`/`document`, dùng được ở SSR lẫn canvas editor. Đầu vào hỏng không ném lỗi
 * — hex sai được đọc như `#000000`.
 */

/** Màu trong không gian OKLCH: `l` 0–1, `c` ≥ 0, `h` độ (0–360). */
export interface Oklch {
  l: number;
  c: number;
  h: number;
}

/** Ngưỡng WCAG AA cho chữ thường. */
export const AA_TEXT = 4.5;

type Rgb = readonly [number, number, number];
const HEX = /^#[0-9a-fA-F]{6}$/;

const isHex = (value: unknown): value is string => typeof value === 'string' && HEX.test(value);

/** `#rrggbb` → sRGB 0–1 (gamma). Hex sai ⇒ đen. */
function parse(hex: string): Rgb {
  if (!isHex(hex)) return [0, 0, 0];
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const clamp01 = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const byte = (x: number): string => Math.round(clamp01(x) * 255).toString(16).padStart(2, '0');
/** sRGB 0–1 → `#rrggbb` (chữ thường). Ngoài gamut ⇒ kẹp từng kênh. */
const format = ([r, g, b]: Rgb): string => `#${byte(r)}${byte(g)}${byte(b)}`;

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055);

/** Độ sáng tương đối WCAG (0 = đen, 1 = trắng). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parse(hex).map(toLinear) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Tỉ lệ tương phản WCAG giữa hai màu (1–21), đối xứng. */
export function contrast(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// ── OKLab (Björn Ottosson, 2020). OKLCH là toạ độ cực của OKLab. ──
type Lab = readonly [number, number, number];

function hexToLab(hex: string): Lab {
  const [r, g, b] = parse(hex).map(toLinear) as unknown as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function labToHex([L, a, b]: Lab): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return format([
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]);
}

export function hexToOklch(hex: string): Oklch {
  const [l, a, b] = hexToLab(hex);
  const c = Math.hypot(a, b);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return { l, c, h: h < 0 ? h + 360 : h };
}

/** OKLCH → `#rrggbb`; ngoài gamut sRGB ⇒ kẹp. */
export function oklchToHex({ l, c, h }: Oklch): string {
  const rad = (h * Math.PI) / 180;
  return labToHex([l, c * Math.cos(rad), c * Math.sin(rad)]);
}

const mixLab = (from: Lab, to: Lab, t: number): Lab => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
  from[2] + (to[2] - from[2]) * t,
];

/** Màu ưu tiên đầu tiên đạt AA trên `bg`. */
const firstPassing = (bg: string, prefer: readonly unknown[]): string | undefined =>
  prefer.find((p): p is string => isHex(p) && contrast(p, bg) >= AA_TEXT);

/**
 * Màu chữ đạt AA trên `bg`. Lấy màu đầu tiên trong `prefer` đạt ≥ 4.5 (giữ màu chữ shop đã chọn khi nó vốn đọc được);
 * không màu nào đạt ⇒ tự suy: gần trắng hoặc gần đen (phía tương phản cao hơn), ngả nhẹ theo sắc độ của nền (OKLCH).
 * Luôn ≥ 4.5: một trong hai đen/trắng luôn đạt ≥ 4.58 với mọi màu nền, và đó là đường lui cuối.
 */
export function onColor(bg: string, prefer: readonly unknown[] = []): string {
  const kept = firstPassing(bg, prefer);
  if (kept) return kept;
  const light = contrast('#ffffff', bg) >= contrast('#000000', bg);
  const { c, h } = hexToOklch(bg);
  const tint = Math.min(c, 0.03);
  for (const l of light ? [0.97, 0.985] : [0.25, 0.18, 0.1]) {
    const candidate = oklchToHex({ l, c: tint, h });
    if (contrast(candidate, bg) >= AA_TEXT) return candidate;
  }
  return light ? '#ffffff' : '#000000';
}

/**
 * Màu chữ phụ đạt AA trên `bg`: màu đầu tiên trong `prefer` đạt ≥ 4.5; không có ⇒ trộn `on` (mặc định `onColor(bg)`)
 * về phía nền trong OKLab đến khi tương phản còn ~60% của chữ chính (không dưới 4.6). Không bao giờ dưới 4.5.
 */
export function onMuted(bg: string, prefer: readonly unknown[] = [], on: string = onColor(bg)): string {
  const kept = firstPassing(bg, prefer);
  if (kept) return kept;
  const full = contrast(on, bg);
  const target = Math.max(AA_TEXT + 0.1, full * 0.6);
  if (full <= target) return on;
  const from = hexToLab(on);
  const to = hexToLab(bg);
  let lo = 0;
  let hi = 1;
  let best = on;
  for (let i = 0; i < 24; i++) {
    const t = (lo + hi) / 2;
    const candidate = labToHex(mixLab(from, to, t));
    if (contrast(candidate, bg) >= target) {
      best = candidate;
      lo = t;
    } else {
      hi = t;
    }
  }
  return contrast(best, bg) >= AA_TEXT ? best : on;
}

/**
 * Mực accent (S1 review F2): `color` vẽ làm CHỮ/VIỀN trên `bg` (nút outline/underline của recipe) phải đạt AA. Vốn đạt ⇒ giữ
 * nguyên. Không thì dịch độ sáng OKLCH (giữ chroma + hue; ngoài gamut thì kẹp) — tối đi trên nền sáng, sáng lên trên nền tối —
 * từng bước nhỏ, lấy giá trị ĐẦU TIÊN đạt (gần màu gốc nhất). Không còn giá trị nào đạt ⇒ `fallback` (thường là `on-{key}`).
 */
export function inkOn(color: string, bg: string, fallback: string): string {
  if (isHex(color) && contrast(color, bg) >= AA_TEXT) return color;
  const { l, c, h } = hexToOklch(isHex(color) ? color : '#000000');
  const darker = contrast('#000000', bg) >= contrast('#ffffff', bg);
  const STEP = 0.005;
  for (let next = darker ? l - STEP : l + STEP; next >= 0 && next <= 1; next += darker ? -STEP : STEP) {
    const candidate = oklchToHex({ l: next, c, h });
    if (contrast(candidate, bg) >= AA_TEXT) return candidate;
  }
  return fallback;
}
