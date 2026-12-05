// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './app';
import { componentManifests } from '@vsite/builder-components';
import { DEFAULT_ROUTE, type LabRoute } from './route';

describe('view #/site (WEBSITE-010 T7)', () => {
  const html = renderToStaticMarkup(<App route={{ ...DEFAULT_ROUTE, view: 'site', shot: true }} />);

  it('render SiteLayout thật: header + menu (có <details> mobile) + footer', () => {
    expect(html).toMatch(/<header data-vs-chrome=""/);
    expect(html).toMatch(/<footer data-vs-chrome=""/);
    expect(html).toContain('<details class="vs-nav-mobile">');
  });

  it('có vài khối giữa header/footer, gồm khối lồng trong Section', () => {
    const main = /<main>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '';
    expect((main.match(/data-vs-depth="0"/g) ?? []).length).toBeGreaterThanOrEqual(3);
    expect(main).toContain('data-vs-depth="1"');
  });

  it('header, footer và khối gốc mặc định dùng chung lớp nội dung xl + gutter (mép thẳng)', () => {
    const xl = '<div data-vs-container="" class="mx-auto w-full max-w-(--vs-content-xl) px-(--vs-gutter)">';
    expect(html).toContain(`<header data-vs-chrome=""`);
    expect(html.split(xl).length - 1).toBeGreaterThanOrEqual(3);
    expect(/<header[^>]*>(<div[^>]*>)/.exec(html)?.[1]).toBe(xl);
    expect(/<footer[^>]*>(<div[^>]*>)/.exec(html)?.[1]).toBe(xl);
  });
});

describe('mục lục + trang theo component (người review so variant)', () => {
  const page = (route: Partial<LabRoute>) =>
    renderToStaticMarkup(<App route={{ ...DEFAULT_ROUTE, shot: true, ...route }} />);

  it('#/ liệt kê mọi component (nhãn manifest, số variant, link sang #/t/{Type}/default)', () => {
    const html = page({});
    for (const m of componentManifests) {
      expect(html).toContain(`href="#/t/${m.type}/default"`);
      expect(html).toContain(m.label);
      expect(html).toContain(`${String(m.variants.length)} variant`);
    }
  });

  it('#/t/{Type}: mọi variant, mỗi variant có tên, mô tả, thành phần (nhãn prop) và khối render thật', () => {
    for (const m of componentManifests) {
      const html = page({ view: 'type', type: m.type, fixture: 'default' });
      for (const v of m.variants) {
        const block = html.split(`data-lab-variant="${m.type}/${v.key}"`)[1]?.split('data-lab-variant=')[0] ?? '';
        expect(block, `${m.type}/${v.key}`).not.toBe('');
        expect(block).toContain(v.key);
        expect(block).toContain(v.label);
        expect(block).toContain(escapeHtml(v.description));
        for (const p of v.usesProps.filter((x) => !['background', 'paddingY', 'maxWidth'].includes(x))) {
          expect(block).toContain(escapeHtml((m.props[p] as { label: string }).label));
        }
        expect(block).toContain('data-vs-shell');
      }
    }
  });

  it('#/t/{Type} với type lạ ⇒ báo không có, không vỡ', () => {
    expect(page({ view: 'type', type: 'Nope', fixture: 'default' })).toContain('Không có component');
  });
});

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
