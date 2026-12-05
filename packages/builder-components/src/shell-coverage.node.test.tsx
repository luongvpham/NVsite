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

/**
 * Thẻ mở đầu tiên của HTML = phần tử gốc của variant. Bỏ qua `<link rel="preload">` React 19 tự sinh cho ảnh
 * `fetchPriority="high"` (Hero) — khi SSR cả tài liệu nó được nhấc lên `<head>`, không phải con của khối.
 */
const rootTag = (html: string) =>
  /^(?:<link rel="preload"[^>]*\/>)*(<[^>]+>)/.exec(html)?.[1] ?? '';
/** Thẻ mở `[data-vs-container]` đầu tiên = lớp nội dung của khung (không lẫn `max-w` của BlockHeader/Hero căn giữa). */
const containerTag = (html: string) => /<div data-vs-container=""[^>]*>/.exec(html)?.[0] ?? '';
/** Thẻ mở ngay sau lớp nội dung = phần tử đầu tiên của khối nằm trong khung. */
const firstChildTag = (html: string) =>
  /<div data-vs-container=""[^>]*>(<[a-z][^>]*>)/.exec(html)?.[1] ?? '';
/** Lề/bề rộng riêng kiểu khối cũ — trong khung thì chồng lên gutter/maxWidth (lệch mép với header/footer). */
const OWN_FRAME = /class="[^"]*\b(px-\d+|py-1\d|max-w-(4xl|6xl))\b/;
/** Ngoại lệ có lý do: dải CtaBand là thẻ màu bên trong khung, cần lề trong để chữ không dính mép màu (ruling T4). */
const OWN_FRAME_OK = new Set(['CtaBand/CtaBand01', 'CtaBand/CtaBand02']);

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
    if (key !== 'Section/Section02') expect(containerTag(html)).toContain('max-w-(--vs-content-md)');
  });

  it.each(KEYS.filter((key) => !OWN_FRAME_OK.has(key)))(
    '%s: phần tử đầu trong khung không tự đặt lề/bề rộng (px-*, py-1x, max-w-4xl/6xl)',
    (key) => {
      for (const editing of [false, true]) {
        const html = render(key, undefined, { editing });
        expect(containerTag(html), key).not.toBe('');
        expect(firstChildTag(html)).not.toMatch(OWN_FRAME);
        expect(html).not.toMatch(/\bmax-w-(4xl|6xl)\b/);
      }
    },
  );

  it.each([...OWN_FRAME_OK])('%s (ngoại lệ): vẫn có lề trong — hết lý do thì gỡ khỏi OWN_FRAME_OK', (key) => {
    expect(firstChildTag(render(key))).toMatch(OWN_FRAME);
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

/**
 * Invariant 13 (#125, R5): layout trong khối theo bề rộng KHỐI (container query `@xl:`…), không theo cửa sổ (`md:`/`lg:`) —
 * canvas editor hẹp hơn cửa sổ thì mốc viewport cho bố cục sai. Quét mọi variant × mọi fixture × site/editor.
 * `VIEWPORT_DEBT`: khối chưa dựng lại bằng primitives (WEBSITE-010 chỉ làm Hero/FeatureGrid) — nợ đã biết, chỉ được co lại:
 * sửa xong một khối mà còn để tên ở đây ⇒ đỏ, buộc gỡ.
 */
const VIEWPORT_DEBT = new Set([
  'ImageText/ImageText01',
  'ImageText/ImageText02',
  'ServiceHighlight/ServiceHighlight01',
  'Steps/Steps02',
  'Testimonials/Testimonials01',
  'Testimonials/Testimonials02',
]);
/** Class có tiền tố mốc viewport của Tailwind, trong thuộc tính `class`. */
const viewportClasses = (html: string) =>
  [...html.matchAll(/class="([^"]*)"/g)].flatMap((m) =>
    (m[1] ?? '').split(/\s+/).filter((c) => /^(?:sm|md|lg|xl|2xl):/.test(c)),
  );
const allViewportClasses = (key: string) =>
  Object.values(fixturesFor(key) ?? {}).flatMap((props) => [
    ...viewportClasses(render(key, props)),
    ...viewportClasses(render(key, props, { editing: true })),
  ]);

describe('invariant 13 — không mốc viewport trong layout khối', () => {
  it.each(KEYS.filter((key) => !VIEWPORT_DEBT.has(key)))('%s: không class sm:/md:/lg:/xl:', (key) => {
    expect(allViewportClasses(key)).toEqual([]);
  });

  it.each([...VIEWPORT_DEBT])('%s (nợ đã biết): vẫn còn mốc viewport — sửa rồi thì gỡ khỏi VIEWPORT_DEBT', (key) => {
    expect(KEYS).toContain(key);
    expect(allViewportClasses(key).length).toBeGreaterThan(0);
  });
});
