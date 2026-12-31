// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Carousel } from './carousel';

/** #133 — chưa có JS vẫn xem được: HTML server là dải cuộn scroll-snap, không nút (WEBSITE-012 R2). */
describe('Carousel SSR', () => {
  const html = renderToStaticMarkup(
    <Carousel label="Đối tác" autoplay dots>
      {[<p key="a">Một</p>, <p key="b">Hai</p>]}
    </Carousel>,
  );

  it('vùng có nhãn, mỗi ô là một nhóm, dải cuộn có scroll-snap', () => {
    expect(html).toMatch(/role="region"[^>]*aria-roledescription="carousel"[^>]*aria-label="Đối tác"/);
    expect(html.match(/role="group"/g)).toHaveLength(2);
    expect(html).toMatch(/class="[^"]*\boverflow-x-auto\b[^"]*\bsnap-x\b/);
    expect(html).toContain('snap-start');
  });

  it('không nút nào ở HTML server', () => {
    expect(html).not.toContain('<button');
  });
});
