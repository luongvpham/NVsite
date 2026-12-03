// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './app';
import { DEFAULT_ROUTE } from './route';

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
