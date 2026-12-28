import { describe, expect, it } from 'vitest';
import { contrast, hexToOklch, inkOn, oklchToHex, onColor, onMuted, relativeLuminance } from './color';

/**
 * Màu chữ theo nền (WEBSITE-011 T3, #129). Hàm thuần, isomorphic (#23) — chạy ở Node.
 * Bất biến: `onColor(bg)` và `onMuted(bg)` luôn đạt WCAG AA (≥ 4.5:1) so với `bg`, với MỌI màu nền.
 */

/** PRNG có seed (mulberry32) — 500 màu "ngẫu nhiên" nhưng lần chạy nào cũng y hệt. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(129);
const hex2 = (n: number) => n.toString(16).padStart(2, '0');
const RANDOM_COLORS = Array.from(
  { length: 500 },
  () => `#${hex2(Math.floor(rand() * 256))}${hex2(Math.floor(rand() * 256))}${hex2(Math.floor(rand() * 256))}`,
);
/** Các ca biên: xám giữa (đen/trắng đều ~4.5), màu bão hoà, gần đen/trắng. */
const EDGE_COLORS = ['#777777', '#767676', '#808080', '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#7c3aed', '#9d5c63', '#e8d5b7'];

describe('môi trường', () => {
  it('chạy ở Node, không có window/document (isomorphic, #23)', () => {
    expect(typeof globalThis.window).toBe('undefined');
    expect(typeof globalThis.document).toBe('undefined');
  });
});

describe('contrast — khớp giá trị WCAG mẫu', () => {
  it('đen/trắng = 21', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5);
  });

  it('xám #777777 so với trắng ≈ 4.48', () => {
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it('cùng màu = 1; đối xứng', () => {
    expect(contrast('#7c3aed', '#7c3aed')).toBe(1);
    expect(contrast('#7c3aed', '#ffffff')).toBe(contrast('#ffffff', '#7c3aed'));
  });

  it('độ sáng tương đối: trắng 1, đen 0', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 6);
    expect(relativeLuminance('#000000')).toBe(0);
  });
});

describe('hex ⇄ OKLCH', () => {
  it.each(['#000000', '#ffffff', '#7c3aed', '#9d5c63', '#1d4ed8', '#e8d5b7', '#123456'])('%s đi một vòng ra lại chính nó', (hex) => {
    expect(oklchToHex(hexToOklch(hex))).toBe(hex);
  });

  it('trắng L≈1, đen L=0, xám không có sắc độ', () => {
    expect(hexToOklch('#ffffff').l).toBeCloseTo(1, 3);
    expect(hexToOklch('#000000').l).toBe(0);
    expect(hexToOklch('#777777').c).toBeLessThan(0.001);
  });

  it('ngoài gamut ⇒ kẹp về hex hợp lệ', () => {
    expect(oklchToHex({ l: 0.7, c: 0.4, h: 140 })).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('onColor / onMuted — luôn đạt AA', () => {
  it.each([...EDGE_COLORS])('biên %s', (bg) => {
    expect(contrast(onColor(bg), bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(onMuted(bg), bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('500 màu ngẫu nhiên (seed cố định): onColor ≥ 4.5 và onMuted ≥ 4.5', () => {
    const fails = RANDOM_COLORS.filter((bg) => contrast(onColor(bg), bg) < 4.5 || contrast(onMuted(bg), bg) < 4.5);
    expect(fails).toEqual([]);
  });

  it('kết quả là hex #rrggbb', () => {
    for (const bg of RANDOM_COLORS.slice(0, 50)) {
      expect(onColor(bg)).toMatch(/^#[0-9a-f]{6}$/);
      expect(onMuted(bg)).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('màu ưu tiên đạt 4.5 ⇒ giữ nguyên (site cũ không đổi màu chữ khi vốn đã đọc được, R1)', () => {
    expect(onColor('#ffffff', ['#111827'])).toBe('#111827');
    expect(onMuted('#ffffff', ['#6b7280'])).toBe('#6b7280');
  });

  it('màu ưu tiên không đạt ⇒ bỏ qua, lấy màu kế tiếp đạt hoặc tự suy', () => {
    expect(onColor('#7c3aed', ['#111827', '#ffffff'])).toBe('#ffffff');
    const derived = onColor('#7c3aed', ['#6d28d9']);
    expect(contrast(derived, '#7c3aed')).toBeGreaterThanOrEqual(4.5);
  });

  it('chữ phụ nhạt hơn (gần nền hơn) hoặc bằng chữ chính, không bao giờ "đậm" hơn', () => {
    for (const bg of RANDOM_COLORS.slice(0, 100)) {
      expect(contrast(onMuted(bg), bg)).toBeLessThanOrEqual(contrast(onColor(bg), bg) + 1e-9);
    }
  });

  it('nền sáng ⇒ chữ tối, nền tối ⇒ chữ sáng', () => {
    expect(relativeLuminance(onColor('#fffaf5'))).toBeLessThan(0.2);
    expect(relativeLuminance(onColor('#0f172a'))).toBeGreaterThan(0.6);
  });

  it('đầu vào hỏng không ném', () => {
    expect(() => onColor('tím')).not.toThrow();
    expect(() => contrast('x', '#fff')).not.toThrow();
  });
});

/**
 * Mực accent (S1 review F2): màu primary vẽ làm CHỮ/VIỀN thẳng trên nền (nút outline/underline của recipe) phải đạt 4.5.
 * Giữ primary khi vốn đạt; không thì dịch độ sáng OKLCH (giữ sắc độ) — tối đi trên nền sáng, sáng lên trên nền tối;
 * không còn giá trị nào đạt ⇒ đường lui.
 */
describe('inkOn — mực accent đạt AA, giữ sắc độ', () => {
  it('primary vốn đạt 4.5 trên nền ⇒ giữ nguyên', () => {
    expect(inkOn('#7c3aed', '#ffffff', '#111827')).toBe('#7c3aed');
  });

  it('nền sáng ⇒ tối hơn primary, nền tối ⇒ sáng hơn primary; sắc độ gần như giữ', () => {
    const onLight = inkOn('#9d5c63', '#e6d8c8', '#3b2f2f');
    expect(contrast(onLight, '#e6d8c8')).toBeGreaterThanOrEqual(4.5);
    expect(relativeLuminance(onLight)).toBeLessThan(relativeLuminance('#9d5c63'));
    expect(Math.abs(hexToOklch(onLight).h - hexToOklch('#9d5c63').h)).toBeLessThan(10);
    const onDark = inkOn('#9d5c63', '#3b2f2f', '#ffffff');
    expect(contrast(onDark, '#3b2f2f')).toBeGreaterThanOrEqual(4.5);
    expect(relativeLuminance(onDark)).toBeGreaterThan(relativeLuminance('#9d5c63'));
  });

  it('500 primary ngẫu nhiên × 500 nền ngẫu nhiên (seed cố định): luôn ≥ 4.5 khi đường lui đạt', () => {
    const fails: string[] = [];
    RANDOM_COLORS.forEach((primary, i) => {
      const bg = RANDOM_COLORS[(i * 7 + 3) % RANDOM_COLORS.length] ?? '#ffffff';
      const ink = inkOn(primary, bg, onColor(bg));
      if (!/^#[0-9a-f]{6}$/.test(ink) || contrast(ink, bg) < 4.5) fails.push(`${primary}/${bg}→${ink}`);
    });
    expect(fails).toEqual([]);
  });

  it('đầu vào hỏng không ném', () => {
    expect(() => inkOn('tím', '#ffffff', '#000000')).not.toThrow();
  });
});
