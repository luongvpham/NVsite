import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { StatsProps } from '../../generated/component-types';
import manifest from '../../registry/stats.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Stats01 from './Stats01';

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(props: StatsProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Stats01 {...props} />
    </RenderContextProvider>,
  );
}

describe('Stats01', () => {
  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith({}).container.innerHTML).toBe('');
    expect(renderWith({ heading: 'Con số', items: [] }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith({}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('0 item: editor vẫn hiện tiêu đề đã gõ phía trên khung gợi ý (S1, như FeatureGrid)', () => {
    const { getByRole, container } = renderWith({ heading: 'Con số', items: [] }, { editing: true });
    expect(getByRole('heading', { name: 'Con số' })).toBeInTheDocument();
    expect(getByRole('note').textContent).toBe(HINT);
    expect(container.querySelector('[data-stat]')).toBeNull();
  });

  it('item thiếu value: site bỏ item; còn 0 item ⇒ không render khối (R2, R3)', () => {
    const { container } = renderWith({
      heading: 'Con số',
      items: [{ value: '10+', label: 'Năm kinh nghiệm' }, { label: 'Không có số' }, { value: ' ', label: 'Số trắng' }],
    });
    expect(container.querySelectorAll('[data-stat]')).toHaveLength(1);
    expect(container.textContent).toContain('10+');
    expect(container.textContent).toContain('Năm kinh nghiệm');
    expect(container.textContent).not.toContain('Không có số');
    expect(container.textContent).not.toContain('Số trắng');

    const none = renderWith({ heading: 'Con số', items: [{ label: 'Không có số' }] });
    expect(none.container.innerHTML).toBe('');
  });

  it('item thiếu value: editor vẫn hiện item với chữ gợi ý (R2)', () => {
    const { container } = renderWith({ items: [{ value: '98%' }, { label: 'Không có số' }] }, { editing: true });
    expect(container.querySelectorAll('[data-stat]')).toHaveLength(2);
    expect(container.textContent).toContain('Chưa có con số');
    expect(container.textContent).toContain('Không có số');
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('value là text, render nguyên văn (không parse HTML)', () => {
    const { container } = renderWith({ items: [{ value: '<b>5</b>', label: 'Chi nhánh' }] });
    expect(container.querySelector('b')).toBeNull();
    expect(container.textContent).toContain('<b>5</b>');
  });

  it('không có richText hay link trong manifest ⇒ không có thẻ <a>', () => {
    const kinds: string[] = [...Object.values(manifest.props), ...Object.values(manifest.props.items.itemProps)].map((p) => p.kind);
    expect(kinds).not.toContain('richText');
    expect(kinds).not.toContain('link');
    const { container } = renderWith({ items: [{ value: '1' }] });
    expect(container.querySelector('a')).toBeNull();
  });
});
