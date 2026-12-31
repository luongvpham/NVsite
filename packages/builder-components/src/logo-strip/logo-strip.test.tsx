import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { LogoStripProps } from '../../generated/component-types';
import { logoStripPropsSchema } from '../../generated/props-schemas';
import manifest from '../../registry/logo-strip.manifest';
import { RenderContextProvider } from '../context';
import { logoStripFixtures as fx } from './logo-strip.fixtures';
import LogoStrip01 from './LogoStrip01';

const HINT = `${manifest.label} — bấm Cài đặt để thêm nội dung`;

const show = (props: LogoStripProps, editing = false) =>
  render(
    <RenderContextProvider
      value={{
        editing,
        resolveImage: (id, preset) => `/img/${id}?${preset}`,
        resolveUrl: (l) => (l.kind === 'external' ? l.url : '#'),
      }}
    >
      <LogoStrip01 {...props} />
    </RenderContextProvider>,
  );
const img = (alt?: string) => ({ imageId: 'x', ...(alt ? { alt } : {}) });
const track = (c: HTMLElement) => c.querySelector('[data-vs-track]') as HTMLElement;

describe('LogoStrip01', () => {
  it('đầu khối (h2 + mô tả) rồi tới dải logo mang nhãn = tiêu đề', () => {
    const { container, getByRole } = show(fx.default);
    const h2 = getByRole('heading', { level: 2 });
    const region = getByRole('region', { name: fx.default.heading });
    expect(h2.compareDocumentPosition(region) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.textContent).toContain('chọn dùng');
    expect(within(region).getAllByRole('group')).toHaveLength(16);
  });

  it('không tiêu đề ⇒ nhãn dải là "Dải logo"', () => {
    show({ items: fx.few.items }).getByRole('region', { name: manifest.label });
  });

  it('logo: preset khớp manifest, không cắt (object-contain), alt = tên, bọc trong liên kết', () => {
    const { getByRole } = show({ items: fx.few.items });
    const link = getByRole('link', { name: 'Mộc An' });
    expect(link).toHaveAttribute('href', 'https://vsite.vn');
    const image = within(link).getByRole('img');
    expect(image).toHaveAttribute('src', `/img/logo/moc-an?${manifest.props.items.itemProps.image.preset}`);
    expect(image).toHaveClass('object-contain');
  });

  it('không tên ⇒ alt của ảnh; không cả hai ⇒ liên kết có nhãn theo số thứ tự', () => {
    const link = { kind: 'external', url: 'https://a.vn' } as const;
    const { getByRole } = show({ items: [{ image: img('Alt ảnh'), link }, { image: img(), link }] });
    getByRole('link', { name: 'Alt ảnh' });
    getByRole('link', { name: 'Liên kết 2' });
  });

  it('không liên kết ⇒ ô không bấm được', () => {
    const { queryByRole, getByRole } = show({ items: [{ image: img(), name: 'A' }] });
    expect(queryByRole('link')).toBeNull();
    getByRole('img', { name: 'A' });
  });

  it.each([
    [undefined, false],
    ['1', false],
    ['2', true],
  ] as const)('rows=%s ⇒ 2 hàng: %s', (rows, two) => {
    const { container } = show({ rows, items: fx.few.items });
    expect(track(container).classList.contains('grid-rows-2')).toBe(two);
  });

  it('không ảnh: có tên ⇒ hiện chữ; không tên ⇒ site bỏ mục, editor giữ ô giữ chỗ', () => {
    const site = show(fx.noImage);
    expect(site.getAllByRole('group')).toHaveLength(3);
    site.getByText('Tiệm Vải Ươm');
    site.unmount();
    const editor = show(fx.noImage, true);
    expect(editor.getAllByRole('group')).toHaveLength(4);
    expect(editor.container.querySelectorAll('[data-vs-media-placeholder]')).toHaveLength(1);
  });

  it('items trống: site không render; editor giữ tiêu đề + gợi ý', () => {
    expect(show(fx.empty).container.innerHTML).toBe('');
    const { getByRole } = show(fx.empty, true);
    getByRole('heading', { name: 'Không có logo' });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('không mục nào có ảnh hay tên: site không render; editor vẽ ô giữ chỗ cho từng mục', () => {
    const props = { heading: 'Không có logo', items: [{}, { name: '  ' }] };
    expect(show(props).container.innerHTML).toBe('');
    expect(show(props, true).container.querySelectorAll('[data-vs-media-placeholder]')).toHaveLength(2);
  });

  it.each([undefined, 'logo'] as const)('imageSize=%s ⇒ dáng logo', (imageSize) => {
    const { getAllByRole } = show({ imageSize, items: fx.few.items });
    expect(getAllByRole('img')[0]).toHaveClass('object-contain');
  });

  it('imageSize=large ⇒ khung 3:1, ảnh phủ kín, cùng preset, vẫn là liên kết', () => {
    const { getByRole } = show(fx.large);
    const image = within(getByRole('link', { name: 'Ưu đãi tháng này' })).getByRole('img');
    expect(image).toHaveClass('object-cover');
    expect(image.parentElement).toHaveClass('aspect-3/1');
    expect(image).toHaveAttribute('src', `/img/banner/uu-dai-thang?${manifest.props.items.itemProps.image.preset}`);
  });

  it('large thiếu ảnh: có tên ⇒ chữ trong khung 3:1; không tên ⇒ site bỏ, editor giữ ô 3:1', () => {
    const site = show(fx.largeNoImage);
    expect(site.getAllByRole('group')).toHaveLength(2);
    expect(site.getByText('Tuần lễ vàng Ở Ặ Ỷ').closest('.aspect-3\\/1')).not.toBeNull();
    site.unmount();
    const editor = show(fx.largeNoImage, true);
    expect(editor.getAllByRole('group')).toHaveLength(3);
    expect(editor.container.querySelector('[data-vs-media-placeholder]')).toHaveClass('aspect-3/1');
  });

  it('số logo không giới hạn (Spec: không `maxItems`)', () => {
    const items = Array.from({ length: 300 }, () => ({ name: 'A' }));
    expect(logoStripPropsSchema.safeParse({ items }).success).toBe(true);
  });
});
