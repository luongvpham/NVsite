// @vitest-environment node
import type { ComponentType, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { registryMap } from '../generated/registry-map';
import { RenderContextProvider } from './context';
import { FIXTURE_BINDING_DATA, fixturesFor } from './fixtures';

/**
 * Mọi variant có gốc là `BlockShell` (#124, plan §6 "Mọi variant gốc là BlockShell"). Thêm variant mới mà quên bọc khung
 * ⇒ ca của nó đỏ ở đây. Render ở Node (#23).
 */
const KEYS = Object.keys(registryMap);

function render(
  key: string,
  props?: Record<string, unknown>,
  ctx: { editing?: boolean } = {},
): string {
  const Component = registryMap[key] as
    ComponentType<Record<string, unknown> & { children?: ReactNode }> | undefined;
  if (!Component) throw new Error(`registryMap thiếu ${key}`);
  return renderToStaticMarkup(
    <RenderContextProvider value={{ bindingData: FIXTURE_BINDING_DATA, ...ctx }}>
      <Component {...(props ?? fixturesFor(key)?.default ?? {})}>
        {key.startsWith('Section') ? <p>nội dung</p> : null}
      </Component>
    </RenderContextProvider>,
  );
}

/** Thẻ mở đầu tiên của HTML = phần tử gốc của variant. */
const rootTag = (html: string) => /^<[^>]+>/.exec(html)?.[0] ?? '';

/** Khối mặc định tràn viền (data-needs §1). Section02 luôn tràn viền. */
const FULL_BY_DEFAULT = /^(Hero|CtaBand)\/|^Section\/Section02$/;

describe('mọi variant: gốc là BlockShell', () => {
  it('có fixture `default` cho mọi key registryMap', () => {
    for (const key of KEYS) expect(fixturesFor(key)?.default, key).toBeDefined();
  });

  it.each(KEYS)('%s: phần tử gốc có data-vs-shell, depth 0', (key) => {
    const root = rootTag(render(key));
    expect(root).toContain('data-vs-shell=""');
    expect(root).toContain('data-vs-depth="0"');
  });

  it.each(KEYS.filter((key) => FULL_BY_DEFAULT.test(key)))(
    '%s: trống ⇒ tràn viền (không max-w)',
    (key) => {
      expect(render(key)).not.toContain('max-w-(--vs-content-');
    },
  );

  it.each(KEYS.filter((key) => !FULL_BY_DEFAULT.test(key)))('%s: trống ⇒ bề rộng xl', (key) => {
    expect(render(key)).toContain('max-w-(--vs-content-xl)');
  });

  it.each(KEYS)('%s: 3 prop khung có hiệu lực (nền, khoảng cách, bề rộng)', (key) => {
    const html = render(key, {
      ...fixturesFor(key)?.default,
      background: 'surface',
      paddingY: 'sm',
      maxWidth: 'md',
    });
    const root = rootTag(html);
    expect(root).toContain('background-color:var(--vs-color-surface');
    expect(root).toContain('padding-block:calc(var(--vs-section-gap, 4rem) * 0.4)');
    if (key !== 'Section/Section02') expect(html).toContain('max-w-(--vs-content-md)');
  });

  it.each(KEYS)('%s: bỏ padding/bề rộng gốc cũ (px-6, max-w-4xl/6xl)', (key) => {
    const root = rootTag(render(key));
    expect(root).not.toMatch(/\b(px-6|py-12|max-w-(4xl|6xl))\b/);
  });
});

describe('R1 — khối rỗng: site không có vỏ khung, editor có khung gợi ý trong vỏ', () => {
  /** Khối có nhánh "rỗng" (Section luôn render children; Hero bắt buộc `title` khi publish). */
  const EMPTYABLE = KEYS.filter((key) => !/^(Section|Hero)\//.test(key));

  it('phủ Gallery, FeatureGrid, Steps, Testimonials, Stats, Faq', () => {
    for (const type of ['Gallery', 'FeatureGrid', 'Steps', 'Testimonials', 'Stats', 'Faq']) {
      expect(
        EMPTYABLE.some((key) => key.startsWith(`${type}/`)),
        type,
      ).toBe(true);
    }
  });

  it.each(EMPTYABLE)('%s: props rỗng trên site ⇒ HTML rỗng', (key) => {
    expect(render(key, {})).toBe('');
  });

  it.each(EMPTYABLE)('%s: props rỗng trong editor ⇒ khung gợi ý nằm trong BlockShell', (key) => {
    const html = render(key, {}, { editing: true });
    expect(rootTag(html)).toContain('data-vs-shell=""');
    expect(html).toContain('role="note"');
  });
});
