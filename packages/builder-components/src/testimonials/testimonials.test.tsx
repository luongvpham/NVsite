import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { TestimonialsProps } from '../../generated/component-types';
import manifest from '../../registry/testimonials.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Testimonials01 from './Testimonials01';
import Testimonials02 from './Testimonials02';

const VARIANTS: [string, ComponentType<TestimonialsProps>][] = [
  ['Testimonials01', Testimonials01],
  ['Testimonials02', Testimonials02],
];

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(
  Component: ComponentType<TestimonialsProps>,
  props: TestimonialsProps,
  ctx: Partial<RenderContextValue> = {},
) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith(Component, {}).container.innerHTML).toBe('');
    expect(renderWith(Component, { heading: 'Khách nói gì', items: [] }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith(Component, {}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('0 item: editor vẫn hiện tiêu đề đã gõ phía trên khung gợi ý (S1, như FeatureGrid)', () => {
    const { getByRole, container } = renderWith(Component, { heading: 'Khách nói gì', items: [] }, { editing: true });
    expect(getByRole('heading', { name: 'Khách nói gì' })).toBeInTheDocument();
    expect(getByRole('note').textContent).toBe(HINT);
    expect(container.querySelector('[data-testimonials]')).toBeNull();
  });

  it('item thiếu quote: site bỏ item; còn 0 item ⇒ không render khối (R2)', () => {
    const { container } = renderWith(Component, {
      heading: 'Khách nói gì',
      items: [{ quote: 'Rất hài lòng', name: 'Lan' }, { name: 'Không lời' }, { quote: '   ', name: 'Lời trắng' }],
    });
    expect(container.querySelectorAll('figure')).toHaveLength(1);
    expect(container.textContent).toContain('Rất hài lòng');
    expect(container.textContent).not.toContain('Không lời');
    expect(container.textContent).not.toContain('Lời trắng');

    const none = renderWith(Component, { heading: 'Khách nói gì', items: [{ name: 'Không lời' }] });
    expect(none.container.innerHTML).toBe('');
  });

  it('item thiếu quote: editor vẫn hiện item với chữ gợi ý (R2)', () => {
    const { container } = renderWith(Component, { items: [{ quote: 'Tốt' }, { name: 'Không lời' }] }, { editing: true });
    expect(container.querySelectorAll('figure')).toHaveLength(2);
    expect(container.textContent).toContain('Chưa có lời trích');
    expect(container.textContent).toContain('Không lời');
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('quote là text thường (manifest kind text, multiline): không parse HTML, giữ xuống dòng', () => {
    expect(manifest.props.items.itemProps.quote.kind).toBe('text');
    expect(manifest.props.items.itemProps.quote.multiline).toBe(true);
    const { container } = renderWith(Component, { items: [{ quote: '<b>Rất</b> hài lòng.\nSẽ quay lại.', name: 'Lan' }] });
    const quote = container.querySelector('blockquote');
    expect(container.querySelector('b')).toBeNull();
    expect(quote?.textContent).toBe('<b>Rất</b> hài lòng.\nSẽ quay lại.');
    expect(quote?.className).toContain('whitespace-pre-line');
  });

  it('tên và mô tả khách hiện ở chú thích', () => {
    const { container } = renderWith(Component, { items: [{ quote: 'Tốt', name: 'Chị Lan', role: 'Khách quen' }] });
    const caption = container.querySelector('figcaption');
    expect(caption?.textContent).toContain('Chị Lan');
    expect(caption?.textContent).toContain('Khách quen');
  });

  it('ảnh đại diện qua ctx.resolveImage đúng preset manifest', () => {
    const calls: [string, string][] = [];
    const resolveImage: RenderContextValue['resolveImage'] = (id, preset) => {
      calls.push([id, preset]);
      return `/media/${id}`;
    };
    const { container } = renderWith(
      Component,
      { items: [{ quote: 'Tốt', name: 'Lan', avatar: { imageId: 'img-1', alt: 'Chân dung' } }] },
      { resolveImage },
    );
    expect(calls).toEqual([['img-1', manifest.props.items.itemProps.avatar.preset]]);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/media/img-1');
    expect(img?.getAttribute('alt')).toBe('Chân dung');
    expect(container.querySelector('[data-avatar-initial]')).toBeNull();
  });

  it('không có avatar ⇒ hiện chữ cái đầu của name; không có cả name ⇒ không có ô đại diện', () => {
    const { container } = renderWith(Component, { items: [{ quote: 'Tốt', name: ' lan anh' }] });
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-avatar-initial]')?.textContent).toBe('L');

    const noName = renderWith(Component, { items: [{ quote: 'Tốt' }] });
    expect(noName.container.querySelector('[data-avatar-initial]')).toBeNull();
    expect(noName.container.querySelector('img')).toBeNull();
  });

  it('chữ cái đầu chuẩn hoá NFC (S7): tên gõ dạng NFD (a + dấu sắc rời) ⇒ "Á" trọn, không mất dấu', () => {
    const nfd = 'ánh';
    expect(nfd).toHaveLength(4);
    const { container } = renderWith(Component, { items: [{ quote: 'Tốt', name: nfd }] });
    expect(container.querySelector('[data-avatar-initial]')?.textContent).toBe('Á');
  });

  it('không phải Review: không có số sao hay điểm đánh giá, không link', () => {
    const { container } = renderWith(Component, { items: [{ quote: 'Tốt', name: 'Lan' }] });
    expect(container.textContent).not.toMatch(/[★☆]/);
    expect(container.querySelector('[aria-label*="sao"], [data-rating]')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
  });
});

describe('khác nhau giữa hai variant', () => {
  it('Testimonials01 là lưới thẻ; Testimonials02 xếp dọc trích dẫn lớn', () => {
    const props: TestimonialsProps = { items: [{ quote: 'A' }, { quote: 'B' }] };
    expect(renderWith(Testimonials01, props).container.querySelector('[data-testimonials]')?.className).toContain('md:grid-cols-2');
    const big = renderWith(Testimonials02, props).container;
    expect(big.querySelector('[data-testimonials]')?.className).not.toContain('grid-cols');
    expect(big.querySelector('blockquote')?.className).toContain('text-xl');
  });
});
