import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { ImageTextProps } from '../../generated/component-types';
import manifest from '../../registry/image-text.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import ImageText01 from './ImageText01';
import ImageText02 from './ImageText02';

const VARIANTS: [string, ComponentType<ImageTextProps>][] = [
  ['ImageText01', ImageText01],
  ['ImageText02', ImageText02],
];

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(Component: ComponentType<ImageTextProps>, props: ImageTextProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith(Component, {}).container.innerHTML).toBe('');
    // Chỉ có vị trí ảnh / nút không chữ / body rỗng sau sanitize ⇒ vẫn là khối rỗng.
    expect(renderWith(Component, { imagePosition: 'right', cta: {}, body: '<script>x</script>' }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith(Component, {}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('body sanitize theo profile basic: giữ <h2>/<p>, lọc <script> và thuộc tính lạ', () => {
    const { container } = renderWith(Component, {
      body: '<h2>Tiêu</h2><p onclick="x()">Đoạn</p><script>alert(1)</script><img src="x">',
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('h2')?.textContent).toBe('Tiêu');
    expect(container.querySelector('p')?.textContent).toBe('Đoạn');
    expect(container.querySelector('p')?.hasAttribute('onclick')).toBe(false);
  });

  it('ảnh qua ctx.resolveImage đúng preset manifest, alt lấy từ ảnh', () => {
    const calls: [string, string][] = [];
    const resolveImage: RenderContextValue['resolveImage'] = (id, preset) => {
      calls.push([id, preset]);
      return `/media/${id}`;
    };
    const { container } = renderWith(Component, { body: '<p>A</p>', image: { imageId: 'img-1', alt: 'Không gian' } }, { resolveImage });
    expect(calls).toEqual([['img-1', manifest.props.image.preset]]);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/media/img-1');
    expect(img?.getAttribute('alt')).toBe('Không gian');
  });

  it('chỉ có ảnh (chưa có chữ) vẫn render khối', () => {
    const { container } = renderWith(Component, { image: { imageId: 'img-1' } });
    expect(container.querySelector('img')).not.toBeNull();
  });

  it('nút cta qua ctx.resolveUrl; không có label ⇒ không có nút', () => {
    const resolveUrl: RenderContextValue['resolveUrl'] = (link) => (link.kind === 'page' ? `/p/${link.pageId}` : '#x');
    const { container } = renderWith(
      Component,
      { body: '<p>A</p>', cta: { label: 'Tìm hiểu', target: { kind: 'page', pageId: 'p1' } } },
      { resolveUrl },
    );
    const a = container.querySelector('a');
    expect(a?.getAttribute('href')).toBe('/p/p1');
    expect(a?.textContent).toBe('Tìm hiểu');

    const noLabel = renderWith(Component, { body: '<p>A</p>', cta: { target: { kind: 'page', pageId: 'p1' } } }, { resolveUrl });
    expect(noLabel.container.querySelector('a')).toBeNull();
  });

  it('imagePosition: right ⇒ ảnh đứng sau chữ ở màn rộng; mặc định left', () => {
    const media = (imagePosition?: ImageTextProps['imagePosition']) =>
      renderWith(Component, { body: '<p>A</p>', image: { imageId: 'img-1' }, imagePosition }).container.querySelector('[data-media]')
        ?.className;
    expect(media('right')).toContain('@3xl:order-last');
    expect(media('left')).not.toContain('@3xl:order-last');
    expect(media(undefined)).not.toContain('@3xl:order-last');
  });
});

describe('khác nhau giữa hai variant', () => {
  it('ImageText01 giữ tỉ lệ ảnh; ImageText02 phủ kín bằng object-cover (G3)', () => {
    const props: ImageTextProps = { body: '<p>A</p>', image: { imageId: 'img-1' } };
    expect(renderWith(ImageText01, props).container.querySelector('img')?.className).not.toContain('object-cover');
    expect(renderWith(ImageText02, props).container.querySelector('img')?.className).toContain('object-cover');
  });
});
