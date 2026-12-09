// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './app';
import { componentManifests } from '@vsite/builder-components';
import { DEFAULT_ROUTE, type LabRoute } from './route';
import { SPA_PAGE } from './pages/spa';

const PAGE_TYPES = SPA_PAGE.blocks.map((b) => b.type);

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

describe('trang mẫu #/p/spa (WEBSITE-011 T6)', () => {
  const spa = (route: Partial<LabRoute>) =>
    renderToStaticMarkup(<App route={{ ...DEFAULT_ROUTE, view: 'page', page: 'spa', shot: true, ...route }} />);

  it('render đủ 8 khối của trang + SiteLayout', () => {
    const html = spa({ style: 'elegant' });
    expect(html).toMatch(/<header data-vs-chrome=""/);
    const main = /<main>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '';
    expect((main.match(/data-vs-shell/g) ?? []).length).toBeGreaterThanOrEqual(8);
    for (const text of ['Hero', 'FeatureGrid', 'ImageText', 'ServiceGrid', 'Testimonials', 'Gallery', 'Faq', 'CtaBand']) {
      expect(PAGE_TYPES).toContain(text);
    }
    expect(html).toContain('Câu hỏi thường gặp');
  });

  it('style=elegant ⇒ gốc trang mang data-vs-* của elegant, cùng phần tử với biến theme', () => {
    const html = spa({ style: 'elegant' });
    const root = /<div data-lab-page=""[^>]*>/.exec(html)?.[0] ?? '';
    expect(root).toMatch(/data-vs-[a-z-]+="/);
    expect(root).toContain('--vs-');
    expect(root).toContain('#9d5c63'); // primary của elegant, không phải theme a
  });

  it('style khác nhau ⇒ recipe khác nhau', () => {
    const attrs = (style: 'elegant' | 'modern') => /<div data-lab-page=""[^>]*>/.exec(spa({ style }))?.[0] ?? '';
    expect(attrs('elegant')).not.toBe(attrs('modern'));
  });

  it('style=none ⇒ không có data-vs-* ở gốc, dùng token theme a/b như cũ (R7)', () => {
    const root = /<div data-lab-page=""[^>]*>/.exec(spa({ style: 'none', theme: 'b' }))?.[0] ?? '';
    expect(root).not.toMatch(/data-vs-/);
    expect(root).toContain('#0f172a'); // nền theme b
  });

  it('có khối nền primary (dải CtaBand01 không ảnh) với nút chính + nút phụ — cổng mắt thấy khung màu (R3)', () => {
    const band = SPA_PAGE.blocks.find((b) => b.type === 'CtaBand' && b.variant === 'CtaBand01');
    expect(band?.props.image).toBeUndefined();
    expect(band?.props.cta).toBeDefined();
    expect(band?.props.cta2).toBeDefined();
    for (const style of ['elegant', 'modern'] as const) {
      expect(spa({ style })).toContain('--vs-accent:var(--vs-color-accent-on-primary');
    }
  });

  it('trang lạ ⇒ thông báo, không ném', () => {
    expect(spa({ page: 'khong-co' })).toContain('Không có trang');
  });

  it('view khác (#/c) với style ⇒ cũng có data-vs-* ở gốc; style=none thì không', () => {
    const comp = (style: 'elegant' | 'none') =>
      /<div data-lab-page=""[^>]*>/.exec(
        renderToStaticMarkup(
          <App route={{ ...DEFAULT_ROUTE, view: 'component', type: 'Hero', variant: 'Hero01', fixture: 'default', shot: true, style }} />,
        ),
      )?.[0] ?? '';
    expect(comp('elegant')).toMatch(/data-vs-/);
    expect(comp('none')).not.toMatch(/data-vs-/);
  });
});
