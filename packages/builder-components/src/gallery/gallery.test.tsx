import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { GalleryProps } from '../../generated/component-types';
import manifest from '../../registry/gallery.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Gallery01 from './Gallery01';
import Gallery02 from './Gallery02';

const VARIANTS: [string, ComponentType<GalleryProps>][] = [
  ['Gallery01', Gallery01],
  ['Gallery02', Gallery02],
];

const HINT = `${manifest.label} — bấm Cài đặt để thêm nội dung`;

function renderWith(Component: ComponentType<GalleryProps>, props: GalleryProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s — khối rỗng (WEBSITE-007 #2, R1)', (_key, Component) => {
  it('không có ảnh lẫn chú thích: site không render gì', () => {
    expect(renderWith(Component, {}).container.innerHTML).toBe('');
    expect(renderWith(Component, { heading: 'Ảnh', items: [] }).container.innerHTML).toBe('');
    expect(renderWith(Component, { heading: 'Ảnh', items: [{}, { caption: '  ' }] }).container.innerHTML).toBe('');
  });

  it('không có ảnh: editor hiện khung gợi ý theo nhãn khối', () => {
    const { getByRole } = renderWith(Component, {}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('không có ảnh: editor vẫn hiện tiêu đề đã gõ phía trên khung gợi ý', () => {
    const { getByRole } = renderWith(Component, { heading: 'Không gian spa', items: [] }, { editing: true });
    expect(getByRole('heading', { name: 'Không gian spa' })).toBeInTheDocument();
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('có ảnh: render ảnh, không có khung gợi ý (cả editor)', () => {
    const { container } = renderWith(
      Component,
      { items: [{ image: { imageId: 'img-1' } }] },
      { editing: true, resolveImage: (id) => `/img/${id}` },
    );
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('item trống: editor vẽ ô giữ chỗ thay vì khung gợi ý', () => {
    const { container } = renderWith(Component, { items: [{}] }, { editing: true });
    expect(container.querySelectorAll('[data-vs-media-placeholder]')).toHaveLength(1);
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('item chỉ có chú thích vẫn hiện như cũ trên site', () => {
    const { container } = renderWith(Component, { items: [{ caption: 'Một' }] });
    expect(container.querySelector('figcaption')?.textContent).toBe('Một');
  });
});
