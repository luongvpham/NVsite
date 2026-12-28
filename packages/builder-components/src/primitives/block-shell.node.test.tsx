// @vitest-environment node
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { accentOnVar, accentTextOnVar, imageFrameColorVars, mutedOnVar, onColorVar, tokensToCssVars } from '@vsite/theme-engine';
import { describe, expect, it } from 'vitest';
import { BlockShell, type BlockShellProps } from './block-shell';
import { Card } from './card';

/**
 * `BlockShell` — khung chung của mọi khối (WEBSITE-010 T2, #124). Render ở Node (`renderToStaticMarkup`): chứng minh SSR
 * được (#23) và cho kiểm chuỗi `style` nguyên văn.
 */
const GAP = 'var(--vs-section-gap, 4rem)';

const shell = (
  props: Partial<BlockShellProps> & Record<string, unknown> = {},
  children: ReactNode = <p>nội dung</p>,
) => renderToStaticMarkup(<BlockShell {...props}>{children}</BlockShell>);

/** Thẻ mở đầu tiên có `data-vs-shell` (gốc khung) và thẻ Container ngay bên trong. */
const rootTag = (html: string): string => /^<[^>]*data-vs-shell[^>]*>/.exec(html)?.[0] ?? '';
const containerTag = (html: string): string =>
  /<div[^>]*data-vs-container[^>]*>/.exec(html)?.[0] ?? '';

describe('BlockShell — depth 0 (gốc trang), props trống', () => {
  const html = shell();
  const root = rootTag(html);

  it('gốc là <section> có data-vs-shell, data-vs-depth="0", @container', () => {
    expect(html.startsWith('<section')).toBe(true);
    expect(root).toContain('data-vs-depth="0"');
    expect(root).toMatch(/class="[^"]*@container\/block/);
  });

  it('padding trên dưới = --vs-section-gap (lg)', () => {
    expect(root).toContain(`padding-block:${GAP}`);
  });

  it('Container có gutter + max-w-(--vs-content-xl)', () => {
    const c = containerTag(html);
    expect(c).toContain('px-(--vs-gutter)');
    expect(c).toContain('max-w-(--vs-content-xl)');
  });

  it('KHÔNG tô nền (trống = trong suốt)', () => {
    expect(root).not.toContain('background-color');
  });

  it('children nằm nguyên vẹn trong Container', () => {
    expect(html).toContain('<p>nội dung</p>');
  });
});

describe('BlockShell — giá trị hợp lệ', () => {
  it("background: 'surface' ⇒ background-color:var(--vs-color-surface, #f9fafb)", () => {
    expect(rootTag(shell({ background: 'surface' }))).toContain(
      'background-color:var(--vs-color-surface, #f9fafb)',
    );
  });

  it("background: 'textMuted' ⇒ biến kebab", () => {
    expect(rootTag(shell({ background: 'textMuted' }))).toContain('var(--vs-color-text-muted');
  });

  it.each([
    ['none', 'padding-block:0'],
    ['sm', `padding-block:calc(${GAP} * 0.4)`],
    ['md', `padding-block:calc(${GAP} * 0.7)`],
    ['lg', `padding-block:${GAP}`],
  ])('paddingY %s ⇒ %s', (paddingY, expected) => {
    expect(rootTag(shell({ paddingY }))).toContain(expected);
  });

  it.each([
    ['md', 'max-w-(--vs-content-md)'],
    ['lg', 'max-w-(--vs-content-lg)'],
    ['xl', 'max-w-(--vs-content-xl)'],
  ])('maxWidth %s ⇒ %s', (maxWidth, cls) => {
    expect(containerTag(shell({ maxWidth }))).toContain(cls);
  });

  it('maxWidth full ⇒ không class max-w, vẫn gutter', () => {
    const c = containerTag(shell({ maxWidth: 'full' }));
    expect(c).not.toContain('max-w-');
    expect(c).toContain('px-(--vs-gutter)');
  });

  it('defaultMaxWidth="full" ⇒ không class max-w khi maxWidth trống', () => {
    expect(containerTag(shell({ defaultMaxWidth: 'full' }))).not.toContain('max-w-');
  });

  it('maxWidth tường minh thắng defaultMaxWidth', () => {
    expect(containerTag(shell({ defaultMaxWidth: 'full', maxWidth: 'lg' }))).toContain(
      'max-w-(--vs-content-lg)',
    );
  });

  it('bleed ⇒ không gutter, không max-w (ảnh tràn viền)', () => {
    const c = containerTag(shell({ defaultMaxWidth: 'full', bleed: true }));
    expect(c).not.toContain('px-(--vs-gutter)');
    expect(c).not.toContain('max-w-');
  });

  it('as="div" đổi thẻ gốc', () => {
    expect(shell({ as: 'div' }).startsWith('<div')).toBe(true);
  });
});

describe('BlockShell — R3: giá trị lạ/cũ = trống, chuỗi lạ không vào HTML', () => {
  it.each(['muted', '#ff0000', 'url(x)', 'foreground', 'red;position:fixed'])(
    'background %j ⇒ không nền',
    (background) => {
      const html = shell({ background });
      expect(rootTag(html)).not.toContain('background-color');
      expect(html).not.toContain(background);
    },
  );

  it.each([['huge'], [''], [42], [null]])('paddingY %j ⇒ như lg', (paddingY) => {
    const html = shell({ paddingY });
    expect(rootTag(html)).toContain(`padding-block:${GAP}`);
    if (typeof paddingY === 'string' && paddingY) expect(html).not.toContain(paddingY);
  });

  it.each([['xxl'], ['100%'], [7]])('maxWidth %j ⇒ như trống (xl)', (maxWidth) => {
    const html = shell({ maxWidth });
    expect(containerTag(html)).toContain('max-w-(--vs-content-xl)');
    if (typeof maxWidth === 'string') expect(html).not.toContain(maxWidth);
  });

  it('prop __proto__/constructor không lọt', () => {
    expect(rootTag(shell({ background: 'constructor', paddingY: '__proto__' }))).toContain(
      `padding-block:${GAP}`,
    );
  });
});

describe('BlockShell — R2: lồng trong BlockShell khác', () => {
  const nested = (inner: Partial<BlockShellProps> & Record<string, unknown> = {}) =>
    shell(
      {},
      <BlockShell {...inner}>
        <p>con</p>
      </BlockShell>,
    );
  /** Thẻ khung thứ hai (con). */
  const innerRoot = (html: string): string =>
    [...html.matchAll(/<[^>]*data-vs-shell[^>]*>/g)][1]?.[0] ?? '';
  const innerContainer = (html: string): string =>
    [...html.matchAll(/<div[^>]*data-vs-container[^>]*>/g)][1]?.[0] ?? '';

  it('con có data-vs-depth="1"', () => {
    expect(innerRoot(nested())).toContain('data-vs-depth="1"');
  });

  it('con trống ⇒ không padding, không gutter, không max-w', () => {
    const html = nested();
    expect(innerRoot(html)).not.toContain('padding-block');
    expect(innerContainer(html)).not.toContain('px-(--vs-gutter)');
    expect(innerContainer(html)).not.toContain('max-w-');
  });

  it('con có background ⇒ thêm gutter + padding trong nhỏ (sm)', () => {
    const html = nested({ background: 'surface' });
    expect(innerRoot(html)).toContain(`padding-block:calc(${GAP} * 0.4)`);
    expect(innerContainer(html)).toContain('px-(--vs-gutter)');
  });

  it('con đặt paddingY tường minh ⇒ theo giá trị đó', () => {
    expect(innerRoot(nested({ paddingY: 'md' }))).toContain(`padding-block:calc(${GAP} * 0.7)`);
  });

  it('con đặt maxWidth tường minh ⇒ có max-w', () => {
    expect(innerContainer(nested({ maxWidth: 'md' }))).toContain('max-w-(--vs-content-md)');
  });

  it('cháu có data-vs-depth="2"', () => {
    const html = shell(
      {},
      <BlockShell>
        <BlockShell>
          <p>cháu</p>
        </BlockShell>
      </BlockShell>,
    );
    expect(html).toContain('data-vs-depth="2"');
  });
});

describe('BlockShell — lớp media + overlay, tone, minHeight', () => {
  it('media ⇒ lớp absolute inset-0 -z-10 nằm TRƯỚC Container', () => {
    const html = shell({ media: <img alt="" src="/x.jpg" /> });
    const layer = html.indexOf('data-vs-media');
    expect(layer).toBeGreaterThan(-1);
    expect(layer).toBeLessThan(html.indexOf('data-vs-container'));
    expect(html).toMatch(/data-vs-media[^>]*class="[^"]*absolute inset-0 -z-10/);
  });

  it('không media/overlay ⇒ không có lớp media', () => {
    expect(shell()).not.toContain('data-vs-media');
  });

  it('media ở depth ≥ 1 ⇒ có gutter như có background', () => {
    const html = shell(
      {},
      <BlockShell media={<img alt="" src="/x.jpg" />}>
        <p>con</p>
      </BlockShell>,
    );
    const inner = [...html.matchAll(/<div[^>]*data-vs-container[^>]*>/g)][1]?.[0] ?? '';
    expect(inner).toContain('px-(--vs-gutter)');
  });

  it('tone="inverse" ⇒ chữ trắng', () => {
    expect(rootTag(shell({ tone: 'inverse' }))).toContain('text-white');
  });

  it('minHeight="hero" ⇒ khối có chiều cao tối thiểu, nội dung căn giữa dọc', () => {
    const root = rootTag(shell({ minHeight: 'hero' }));
    expect(root).toMatch(/min-h-/);
    expect(root).toContain('justify-center');
  });
});

/**
 * Màu chữ theo nền (WEBSITE-011 T3, #129): khung có `background` đặt bộ biến màu cục bộ theo `on-{key}` — chữ, chữ phụ,
 * nút solid (`--vs-accent`), chữ nút (`--vs-on-accent`) — và `color` để chữ kế thừa đổi theo.
 */
describe('BlockShell — màu chữ theo nền (#129)', () => {
  const FRAME_VARS = ['--vs-color-text', '--vs-color-text-muted', '--vs-accent', '--vs-on-accent', '--vs-accent-ink'];
  const innerRoot = (html: string): string => [...html.matchAll(/<[^>]*data-vs-shell[^>]*>/g)][1]?.[0] ?? '';

  it('background="primary" ⇒ style khung đặt text/muted/accent/on-accent theo on-primary', () => {
    const root = rootTag(shell({ background: 'primary' }));
    expect(root).toContain(`--vs-color-text:${onColorVar('primary')}`);
    expect(root).toContain(`--vs-color-text-muted:${mutedOnVar('primary')}`);
    expect(root).toContain(`--vs-accent:${accentOnVar('primary')}`);
    expect(root).toContain(`--vs-on-accent:${accentTextOnVar('primary')}`);
    expect(root).toContain('color:var(--vs-color-text)');
  });

  it('background="secondary" ⇒ theo on-secondary', () => {
    const root = rootTag(shell({ background: 'secondary' }));
    expect(root).toContain(`--vs-color-text:${onColorVar('secondary')}`);
    expect(root).toContain(`--vs-accent:${accentOnVar('secondary')}`);
  });

  it('R4: khung lồng nền background trong khung primary đặt lại ĐỦ bộ theo on-background', () => {
    const html = shell(
      { background: 'primary' },
      <BlockShell background="background">
        <p>con</p>
      </BlockShell>,
    );
    const inner = innerRoot(html);
    expect(inner).toContain(`--vs-color-text:${onColorVar('background')}`);
    expect(inner).toContain(`--vs-color-text-muted:${mutedOnVar('background')}`);
    expect(inner).toContain(`--vs-accent:${accentOnVar('background')}`);
    expect(inner).toContain(`--vs-on-accent:${accentTextOnVar('background')}`);
    expect(inner).toContain('color:var(--vs-color-text)');
    expect(inner).not.toContain('on-primary');
  });

  it('R1: không background ⇒ không đặt biến màu nào, không đặt color', () => {
    for (const html of [shell(), shell({ background: 'muted' }), shell({ background: '#ff0000' })]) {
      const root = rootTag(html);
      for (const v of FRAME_VARS) expect(root).not.toContain(`${v}:`);
      expect(root).not.toMatch(/[;"]color:/);
    }
  });

  it('R1: khung lồng không background ⇒ không đặt gì (kế thừa khung cha)', () => {
    const inner = innerRoot(shell({ background: 'primary' }, <BlockShell><p>con</p></BlockShell>));
    for (const v of FRAME_VARS) expect(inner).not.toContain(`${v}:`);
  });

  it('tone="inverse" có background ⇒ khung trên ảnh thắng khung nền (chữ nằm trên ảnh/lớp phủ), KHÔNG đè color (text-white thắng)', () => {
    const root = rootTag(shell({ background: 'primary', tone: 'inverse' }));
    for (const [k, v] of Object.entries(imageFrameColorVars())) expect(root).toContain(`${k}:${v}`);
    expect(root).not.toContain('on-primary');
    expect(root).not.toMatch(/[;"]color:/);
    expect(root).toContain('text-white');
  });

  it('tone="inverse" (chữ sáng trên ảnh/nền tối) ⇒ đặt đủ bộ biến của khung trên ảnh: mực accent trắng cho nút outline/underline', () => {
    const root = rootTag(shell({ tone: 'inverse', media: <i />, overlay: <i /> }));
    for (const v of FRAME_VARS) expect(root).toContain(`${v}:`);
    expect(root).toContain('--vs-accent-ink:#ffffff');
    // Nút solid giữ đúng fallback cũ (primary/background) — không phong cách thì y như trước (R1).
    expect(root).toContain('--vs-accent:var(--vs-color-primary');
    expect(root).toContain('--vs-on-accent:var(--vs-color-background');
  });
});

/**
 * S1 review F1 (R1 chặt): primary của shop < 3:1 trên nền trắng (teal #14b8a6). Nút solid trong khung nền
 * background/surface/border và trong `Card` phải ra ĐÚNG màu như nút ngoài mọi khung — tính giá trị cuối bằng cách thay
 * `var()` như trình duyệt (biến khung tính tại khung, trên biến gốc trang).
 */
describe('BlockShell/Card — nút solid trong khung nền sáng = ngoài khung (F1)', () => {
  /** Thay `var(--x, fallback)` theo `scope`, lồng nhau được. */
  const resolve = (expr: string, scope: Record<string, string>): string => {
    const start = expr.indexOf('var(');
    if (start < 0) return expr.trim();
    let depth = 0;
    let end = start + 3;
    for (; end < expr.length; end++) {
      if (expr[end] === '(') depth++;
      else if (expr[end] === ')' && --depth === 0) break;
    }
    const inner = expr.slice(start + 4, end);
    const comma = inner.indexOf(',');
    const name = (comma < 0 ? inner : inner.slice(0, comma)).trim();
    const fallback = comma < 0 ? '' : inner.slice(comma + 1);
    const value = scope[name] !== undefined ? scope[name] : resolve(fallback, scope);
    return resolve(expr.slice(0, start) + value + expr.slice(end + 1), scope);
  };
  /** Biến `--*` trong thuộc tính style của thẻ mở đầu tiên khớp `re`, đã tính trên `scope`. */
  const frameScope = (html: string, re: RegExp, scope: Record<string, string>): Record<string, string> => {
    const style = /style="([^"]*)"/.exec(re.exec(html)?.[0] ?? '')?.[1] ?? '';
    const own: Record<string, string> = {};
    for (const decl of style.split(';')) {
      const i = decl.indexOf(':');
      const name = decl.slice(0, i).trim();
      if (name.startsWith('--')) own[name] = resolve(decl.slice(i + 1), scope);
    }
    return { ...scope, ...own };
  };
  // Đúng biểu thức nền/chữ của Button solid (primitives/button.tsx).
  const SOLID_BG = 'var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,#7c3aed)))';
  const SOLID_FG = 'var(--vs-btn-fg,var(--vs-on-accent,var(--vs-color-background,#ffffff)))';
  const root = tokensToCssVars({ colors: { primary: '#14b8a6' } }) as unknown as Record<string, string>;
  const outside = [resolve(SOLID_BG, root), resolve(SOLID_FG, root)];

  it('ngoài khung: teal, chữ background', () => {
    expect(outside).toEqual(['#14b8a6', root['--vs-color-background']]);
  });

  it.each(['background', 'surface', 'border'])('khung nền %s ⇒ nút solid y như ngoài khung', (bg) => {
    const scope = frameScope(shell({ background: bg }), /<[^>]*data-vs-shell[^>]*>/, root);
    expect([resolve(SOLID_BG, scope), resolve(SOLID_FG, scope)]).toEqual(outside);
  });

  it('Card (khung surface) ⇒ nút solid y như ngoài khung', () => {
    const scope = frameScope(renderToStaticMarkup(<Card>x</Card>), /<div[^>]*>/, root);
    expect(scope['--vs-accent']).toBeDefined();
    expect([resolve(SOLID_BG, scope), resolve(SOLID_FG, scope)]).toEqual(outside);
  });
});
