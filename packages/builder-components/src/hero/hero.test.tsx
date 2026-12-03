import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { HeroProps } from '../../generated/component-types';
import manifest from '../../registry/hero.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Hero01 from './Hero01';
import Hero02 from './Hero02';

const VARIANTS: [string, ComponentType<HeroProps>][] = [
  ['Hero01', Hero01],
  ['Hero02', Hero02],
];

const resolveUrl: RenderContextValue['resolveUrl'] = (link) => (link.kind === 'page' ? `/p/${link.pageId}` : '#x');

function renderWith(Component: ComponentType<HeroProps>, props: HeroProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('subtitle là richText: <strong> in đậm, không in thô thẻ', () => {
    expect(manifest.props.subtitle.profile).toBe('inline');
    const { container } = renderWith(Component, { title: 'Chào', subtitle: 'Xin <strong>chào</strong> bạn' });
    expect(container.querySelector('strong')?.textContent).toBe('chào');
    expect(container.textContent).not.toContain('<strong>');
  });

  it('subtitle chuỗi thường giữ nguyên chữ (R8), kể cả ký tự &', () => {
    const { container } = renderWith(Component, { title: 'Chào', subtitle: 'Spa & Massage' });
    expect(container.textContent).toContain('Spa & Massage');
  });

  it('subtitle lọc <script>, thẻ ngoài profile inline và thuộc tính nguy hiểm', () => {
    const { container } = renderWith(Component, {
      title: 'Chào',
      subtitle: '<h2>Lớn</h2><script>alert(1)</script><img src="x" onerror="alert(1)"><strong>Đậm</strong>',
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img[onerror]')).toBeNull();
    expect(container.querySelector('h2')).toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('Đậm');
    expect(container.textContent).toContain('Lớn');
  });

  it('subtitle rỗng sau sanitize ⇒ không có thẻ rỗng', () => {
    const { container } = renderWith(Component, { title: 'Chào', subtitle: '<script>x</script>' });
    expect(container.querySelector('p')).toBeNull();
  });

  it('có eyebrow ⇒ hiện dòng chữ nhỏ; thiếu ⇒ không có thẻ', () => {
    const withEyebrow = renderWith(Component, { title: 'Chào', eyebrow: 'Spa cao cấp' }).container;
    expect(withEyebrow.querySelector('p')?.textContent).toBe('Spa cao cấp');
    const without = renderWith(Component, { title: 'Chào' }).container;
    expect(without.querySelector('p')).toBeNull();
    expect(renderWith(Component, { title: 'Chào', eyebrow: '' }).container.querySelector('p')).toBeNull();
  });

  it('eyebrow chỉ có khoảng trắng ⇒ không có thẻ (S4)', () => {
    expect(renderWith(Component, { title: 'Chào', eyebrow: '   ' }).container.querySelector('p')).toBeNull();
    expect(renderWith(Component, { title: 'Chào', eyebrow: '\n\t' }).container.querySelector('p')).toBeNull();
  });

  it('eyebrow nằm trước tiêu đề', () => {
    const { container } = renderWith(Component, { title: 'Chào', eyebrow: 'Spa' });
    const eyebrow = container.querySelector('p');
    const h1 = container.querySelector('h1');
    expect(eyebrow && h1 && eyebrow.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('hai nút qua ctx.resolveUrl theo thứ tự cta rồi cta2; nút đầu là primary', () => {
    const { container } = renderWith(
      Component,
      {
        title: 'Chào',
        cta: { label: 'Đặt lịch', target: { kind: 'page', pageId: 'p1' } },
        cta2: { label: 'Nhắn Zalo', target: { kind: 'external', url: 'https://zalo.me/1' } },
      },
      { resolveUrl },
    );
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(2);
    expect(anchors[0]?.getAttribute('href')).toBe('/p/p1');
    expect(anchors[0]?.getAttribute('style')).toContain('background-color');
    expect(anchors[1]?.getAttribute('href')).toBe('#x');
    expect(anchors[1]?.textContent).toBe('Nhắn Zalo');
    expect(anchors[1]?.getAttribute('style')).not.toContain('background-color');
  });

  it('nút không label ⇒ ẩn; chỉ cta2 có label ⇒ nút duy nhất là primary; không target ⇒ "#"', () => {
    const { container } = renderWith(Component, { title: 'Chào', cta: { target: { kind: 'page', pageId: 'p1' } }, cta2: { label: 'Gọi ngay' } }, { resolveUrl });
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]?.textContent).toBe('Gọi ngay');
    expect(anchors[0]?.getAttribute('href')).toBe('#');
    expect(anchors[0]?.getAttribute('style')).toContain('background-color');
  });

  it('thiếu cta và cta2 ⇒ không có nút', () => {
    expect(renderWith(Component, { title: 'Chào', cta: {}, cta2: {} }).container.querySelector('a')).toBeNull();
  });
});
