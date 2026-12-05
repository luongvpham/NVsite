import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';
import { describe, expect, it } from 'vitest';
import themeTokensConfig from '../../../config/theme-tokens.json';
import { defaultThemeVars } from './css-vars';

/**
 * Cầu nối theme ↔ Tailwind (WEBSITE-010 T1, #125): `tailwind.css` ánh xạ biến theme `--vs-*` sang utility namespace
 * `vs-*`. Danh sách màu KHÔNG viết tay lần hai — test này buộc file CSS khớp `config/theme-tokens.json`.
 */
const here = dirname(fileURLToPath(import.meta.url));
const cssPath = resolve(here, 'tailwind.css');
const css = readFileSync(cssPath, 'utf8');
const config = themeTokensConfig;
const kebab = (key: string): string => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Mọi khai báo `--name: value;` trong khối `@theme inline { … }`. */
function themeDecls(): Map<string, string> {
  const block = /@theme\s+inline\s*\{([\s\S]*?)\n\}/.exec(css);
  if (!block) throw new Error('tailwind.css thiếu khối @theme inline');
  const body = (block[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
  const decls = new Map<string, string>();
  for (const [, name = '', value = ''] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (decls.has(name)) throw new Error(`khai báo trùng: ${name}`);
    decls.set(name, value.trim());
  }
  return decls;
}

describe('tailwind.css — @theme inline', () => {
  const decls = themeDecls();

  it('(a) mỗi colorKeys có đúng một --color-vs-<kebab>, fallback = defaults.colors[key]; không màu thừa', () => {
    const colorNames = [...decls.keys()].filter((n) => n.startsWith('--color-vs-'));
    expect(colorNames.sort()).toEqual(config.colorKeys.map((k) => `--color-vs-${kebab(k)}`).sort());
    for (const key of config.colorKeys) {
      const value = decls.get(`--color-vs-${kebab(key)}`);
      expect(value).toBe(`var(--vs-color-${kebab(key)}, ${config.defaults.colors[key as keyof typeof config.defaults.colors]})`);
    }
  });

  it('(b) font/radius/shadow fallback = defaultThemeVars', () => {
    expect(decls.get('--font-vs-heading')).toBe(`var(--vs-font-heading, ${defaultThemeVars['--vs-font-heading']})`);
    expect(decls.get('--font-vs-body')).toBe(`var(--vs-font-body, ${defaultThemeVars['--vs-font-body']})`);
    expect(decls.get('--radius-vs')).toBe(`var(--vs-radius, ${defaultThemeVars['--vs-radius']})`);
    expect(decls.get('--shadow-vs')).toBe(`var(--vs-shadow, ${defaultThemeVars['--vs-shadow']})`);
  });

  it('(c) mọi cỡ chữ --text-vs-* nhân var(--vs-font-scale, …); mỗi cỡ có --line-height ≥ 1.15', () => {
    // `--text-vs-h2` là cỡ chữ; `--text-vs-h2--line-height` là thuộc tính phụ của nó (quy ước Tailwind 4).
    const sizeNames = [...decls.keys()].filter((n) => /^--text-vs-[a-z0-9]+$/.test(n));
    expect(sizeNames.length).toBeGreaterThanOrEqual(6);
    for (const name of sizeNames) {
      expect(decls.get(name), name).toContain('var(--vs-font-scale');
      const lh = decls.get(`${name}--line-height`);
      expect(lh, `${name}--line-height`).toBeDefined();
      expect(Number(lh), `${name}--line-height`).toBeGreaterThanOrEqual(1.15);
    }
  });

  it('(d) không định nghĩa biến chrome của portal (--color-primary, --color-background, …)', () => {
    for (const name of decls.keys()) {
      expect(name.startsWith('--color-') ? name.startsWith('--color-vs-') : true, name).toBe(true);
      expect(name.startsWith('--font-') ? name.startsWith('--font-vs-') : true, name).toBe(true);
    }
    expect(css).not.toMatch(/--color-(primary|secondary|background|foreground|muted|border)\s*:/);
  });

  it('token khung là hằng CSS ở :root (không vào theme-tokens.json)', () => {
    for (const name of ['--vs-gutter', '--vs-content-md', '--vs-content-lg', '--vs-content-xl', '--vs-stack-sm', '--vs-stack-md', '--vs-stack-lg']) {
      expect(css).toMatch(new RegExp(`:root\\s*\\{[^}]*${name}\\s*:`));
    }
  });
});

describe('tailwind.css — compile thử bằng tailwindcss (e)', () => {
  const require = createRequire(import.meta.url);
  const twDir = dirname(require.resolve('tailwindcss/package.json'));

  async function build(candidates: string[]): Promise<string> {
    const input = `@import 'tailwindcss/theme.css' layer(theme);\n@import './tailwind.css';\n@tailwind utilities;`;
    const compiler = await compile(input, {
      base: here,
      loadStylesheet: (id, base) => {
        const path = id.startsWith('tailwindcss/') ? resolve(twDir, id.slice('tailwindcss/'.length)) : resolve(base, id);
        return Promise.resolve({ path, base: dirname(path), content: readFileSync(path, 'utf8') });
      },
    });
    return compiler.build(candidates);
  }

  it('bg-vs-primary, text-vs-h2, rounded-vs, shadow-vs, font-vs-heading, @container, @3xl:grid-cols-3 sinh rule', async () => {
    const out = await build([
      'bg-vs-primary',
      'text-vs-h2',
      'rounded-vs',
      'shadow-vs',
      'font-vs-heading',
      '@container',
      '@3xl:grid-cols-3',
    ]);
    expect(out).toMatch(/\.bg-vs-primary\s*\{[^}]*background-color:\s*var\(--vs-color-primary, #7c3aed\)/);
    expect(out).toMatch(/\.text-vs-h2\s*\{[^}]*font-size:[^;]*var\(--vs-font-scale/);
    expect(out).toMatch(/\.rounded-vs\s*\{[^}]*border-radius:\s*var\(--vs-radius/);
    expect(out).toMatch(/\.shadow-vs\s*\{/);
    expect(out).toMatch(/\.font-vs-heading\s*\{[^}]*font-family:\s*var\(--vs-font-heading/);
    expect(out).toMatch(/\.\\@container\s*\{[^}]*container-type:\s*inline-size/);
    expect(out).toMatch(/@container\s*\(width >= 48rem\)\s*\{\s*\.\\@3xl\\:grid-cols-3/);
  });
});
