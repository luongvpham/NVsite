import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { RECIPE_DIMENSIONS, type RecipeDimension } from './styles';

/**
 * `recipes.css` (WEBSITE-011 T4, #128): mỗi giá trị recipe = một bộ biến CSS, chọn bằng `[data-vs-<chiều>='<giá trị>']` trên
 * gốc trang (`resolveDesign().attrs`). Primitive đọc biến với fallback = giá trị cũ tại chỗ dùng (R1) — file này chỉ khai biến.
 */
const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, 'recipes.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const kebab = (key: string): string => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const DIMS = Object.keys(RECIPE_DIMENSIONS) as RecipeDimension[];

interface Rule {
  selector: string;
  attr: string;
  value: string;
  decls: string;
}
const rules: Rule[] = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, sel = '', body = '']) => {
  const selector = sel.trim();
  const m = /\[data-vs-([a-z-]+)='([^']*)'\]/.exec(selector);
  return { selector, attr: m?.[1] ?? '', value: m?.[2] ?? '', decls: body.replace(/\s+/g, ' ').trim() };
});
const attrSelectors = [...css.matchAll(/\[data-vs-([a-z-]+)(?:=['"]?([^'"\]]*)['"]?)?\]/g)].map(([, attr = '', value = '']) => ({ attr, value }));

/** Biến màu mà khung (`BlockShell`, `Card`) đặt lại cục bộ (#129) — xem `frameColorVars`. */
const FRAME_LOCAL = /var\(--vs-(?:color-text|color-text-muted|accent|accent-ink|on-accent)\b/;

describe('recipes.css — mỗi giá trị recipe có đúng một rule, không rule thừa', () => {
  for (const dim of DIMS) {
    const attr = kebab(dim);
    const [first, ...rest] = RECIPE_DIMENSIONS[dim];
    it(`${attr}: giá trị đầu (${first}) ≤ 1 rule, mỗi giá trị còn lại đúng 1 rule`, () => {
      const count = (v: string): number => attrSelectors.filter((s) => s.attr === attr && s.value === v).length;
      expect(count(first), `${attr}='${first}'`).toBeLessThanOrEqual(1);
      for (const v of rest) expect(count(v), `${attr}='${v}'`).toBe(1);
    });
  }

  it('không selector nào ngoài tập (chiều lạ, giá trị lạ, thiếu giá trị)', () => {
    const allowed = new Map<string, readonly string[]>(DIMS.map((d) => [kebab(d), RECIPE_DIMENSIONS[d]]));
    expect(attrSelectors.length).toBeGreaterThan(0);
    for (const { attr, value } of attrSelectors) {
      expect(allowed.has(attr), `data-vs-${attr}`).toBe(true);
      expect(allowed.get(attr), `data-vs-${attr}='${value}'`).toContain(value);
    }
  });

  it('mỗi rule chỉ một selector, chỉ khai biến --vs-* (không thuộc tính CSS thật)', () => {
    for (const r of rules) {
      expect(r.selector, r.selector).not.toContain(',');
      expect(r.attr, r.selector).not.toBe('');
      for (const decl of r.decls.split(';').map((d) => d.trim()).filter(Boolean)) {
        expect(decl, `${r.selector} { ${decl} }`).toMatch(/^--vs-[\w-]+\s*:/);
      }
    }
  });

  it('trong một chiều, các giá trị ra bộ biến khác nhau (recipe thật sự làm gì đó)', () => {
    for (const dim of DIMS) {
      const attr = kebab(dim);
      const bodies = RECIPE_DIMENSIONS[dim].map((v) => rules.find((r) => r.attr === attr && r.value === v)?.decls ?? '(mặc định)');
      expect(new Set(bodies).size, `${attr}: ${bodies.join(' | ')}`).toBe(bodies.length);
    }
  });

  it('R2: không khai ở :root/html; biến tham chiếu màu cục bộ của khung chỉ khai trên phần tử con (`… *`)', () => {
    expect(css).not.toMatch(/:root|(^|[\s,}])html[\s{,]/);
    for (const r of rules.filter((x) => FRAME_LOCAL.test(x.decls))) {
      // `var()` tính tại nơi khai báo: khai trên gốc trang thì nút trong khung nền primary nhận màu của gốc (tàng hình).
      expect(r.selector, r.selector).toMatch(/\]\s+\*$/);
    }
  });

  it('nút outline/underline (chữ/viền vẽ thẳng lên nền khung) đọc mực accent của khung trước — trên ảnh là trắng (T5 fix)', () => {
    for (const value of ['outline', 'underline']) {
      const r = rules.find((x) => x.attr === 'button' && x.value === value);
      expect(r?.decls, value).toMatch(/--vs-btn-fg: var\(--vs-accent-ink, var\(--vs-accent,/);
    }
    const outline = rules.find((x) => x.attr === 'button' && x.value === 'outline');
    expect(outline?.decls).toMatch(/--vs-btn-ring: inset 0 0 0 1px var\(--vs-accent-ink, var\(--vs-accent,/);
  });
});
