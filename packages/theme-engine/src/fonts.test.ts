import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import themeTokens from '../../../config/theme-tokens.json';

const here = dirname(fileURLToPath(import.meta.url));
const fontsCssPath = resolve(here, 'fonts.css');
const fontsCss = existsSync(fontsCssPath) ? readFileSync(fontsCssPath, 'utf8') : '';
const requireFromHere = createRequire(import.meta.url);
const imports = [...fontsCss.matchAll(/@import\s+['"]([^'"]+)['"]/g)].flatMap((m) => (m[1] ? [m[1]] : []));

/** Font mà @fontsource không có weight 300 — font mới không có 300 mà chưa vào đây thì test đỏ (không im lặng bỏ qua). */
const NO_LIGHT_WEIGHT = ['Playfair Display', 'Lora'];

const slug = (name: string): string => name.toLowerCase().replace(/\s+/g, '-');

describe('fonts.css — font tự host có subset tiếng Việt (#130)', () => {
  it('không nạp font từ Google Fonts', () => {
    expect(fontsCss).not.toContain('fonts.googleapis.com');
  });

  for (const font of themeTokens.fonts) {
    describe(font, () => {
      const own = imports.filter((i) => i.includes(`/${slug(font)}/`));

      it('có @import trong fonts.css', () => {
        expect(own.length).toBeGreaterThan(0);
      });

      it('nạp weight 300 (headingWeight light) trừ font không có bản 300 trong danh sách ngoại lệ', () => {
        const hasLight = (() => {
          try {
            requireFromHere.resolve(`@fontsource/${slug(font)}/300.css`);
            return true;
          } catch {
            return false;
          }
        })();
        expect(hasLight, `${font}: ${NO_LIGHT_WEIGHT.includes(font) ? 'đã có 300, bỏ khỏi NO_LIGHT_WEIGHT' : 'ngoại lệ phải ghi vào NO_LIGHT_WEIGHT'}`).toBe(!NO_LIGHT_WEIGHT.includes(font));
        expect(own.some((i) => i.endsWith('/300.css'))).toBe(hasLight);
      });

      it('mỗi file weight có @font-face vietnamese đúng tên font, unicode-range chứa U+1EA0 (khối chữ Việt)', () => {
        for (const spec of own) {
          const css = readFileSync(requireFromHere.resolve(spec), 'utf8');
          expect(css, spec).toContain(`font-family: '${font}'`);
          // Chú thích `/* <font>-vietnamese-<weight>-normal */` đứng ngay trước khối @font-face của subset đó.
          const viFace = /\/\*[^*]*-vietnamese-[^*]*\*\/\s*@font-face\s*\{([^}]*)\}/.exec(css)?.[1];
          expect(viFace, `${spec}: thiếu @font-face vietnamese`).toBeDefined();
          const range = /unicode-range:\s*([^;]+);/.exec(viFace ?? '')?.[1] ?? '';
          expect(range, spec).toContain('U+1EA0');
        }
      });
    });
  }
});
