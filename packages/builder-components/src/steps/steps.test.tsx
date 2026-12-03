import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { StepsProps } from '../../generated/component-types';
import manifest from '../../registry/steps.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Steps01 from './Steps01';
import Steps02 from './Steps02';

const VARIANTS: [string, ComponentType<StepsProps>][] = [
  ['Steps01', Steps01],
  ['Steps02', Steps02],
];

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(Component: ComponentType<StepsProps>, props: StepsProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith(Component, {}).container.innerHTML).toBe('');
    expect(renderWith(Component, { heading: 'Quy trình', items: [] }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith(Component, {}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('0 item: editor vẫn hiện tiêu đề + giới thiệu đã gõ phía trên khung gợi ý (S1, như FeatureGrid)', () => {
    const { getByRole, container } = renderWith(
      Component,
      { heading: 'Quy trình', intro: 'Ba bước đơn giản', items: [] },
      { editing: true },
    );
    expect(getByRole('heading', { name: 'Quy trình' })).toBeInTheDocument();
    expect(container.textContent).toContain('Ba bước đơn giản');
    expect(getByRole('note').textContent).toBe(HINT);
    expect(container.querySelector('ol')).toBeNull();
  });

  it('item thiếu title: site bỏ item, đánh số lại liên tục; còn 0 item ⇒ không render khối (R2)', () => {
    const { container } = renderWith(Component, {
      heading: 'Quy trình',
      items: [{ title: 'Tư vấn' }, { description: 'Không tiêu đề' }, { title: '  ' }, { title: 'Thực hiện' }],
    });
    const steps = container.querySelectorAll('li');
    expect(steps).toHaveLength(2);
    expect(container.textContent).not.toContain('Không tiêu đề');
    expect(steps[0]?.querySelector('[data-step-number]')?.textContent).toBe('1');
    expect(steps[1]?.querySelector('[data-step-number]')?.textContent).toBe('2');
    expect(steps[1]?.textContent).toContain('Thực hiện');

    const none = renderWith(Component, { heading: 'Quy trình', items: [{ description: 'Không tiêu đề' }] });
    expect(none.container.innerHTML).toBe('');
  });

  it('số thứ tự bước không bị ẩn khỏi công nghệ hỗ trợ (danh sách đã bỏ marker)', () => {
    const { container } = renderWith(Component, { items: [{ title: 'Tư vấn' }] });
    expect(container.querySelector('[data-step-number]')?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('item thiếu title: editor vẫn hiện item với chữ gợi ý (R2)', () => {
    const { container } = renderWith(
      Component,
      { items: [{ title: 'Tư vấn' }, { description: 'Không tiêu đề' }] },
      { editing: true },
    );
    expect(container.querySelectorAll('li')).toHaveLength(2);
    expect(container.textContent).toContain('Chưa có tiêu đề');
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('richText (intro, description) sanitize theo profile manifest (inline): lọc <script> và thẻ ngoài profile', () => {
    expect(manifest.props.intro.profile).toBe('inline');
    expect(manifest.props.items.itemProps.description.profile).toBe('inline');
    const { container } = renderWith(Component, {
      intro: '<h2>Lớn</h2><strong>Đậm</strong><script>alert(1)</script>',
      items: [{ title: 'A', description: '<p>Đoạn</p><em>Nghiêng</em><img src="x" onerror="alert(1)">' }],
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('h2')).toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('Đậm');
    expect(container.querySelector('em')?.textContent).toBe('Nghiêng');
    expect(container.textContent).toContain('Lớn');
  });

  it('không có link (manifest không khai link) ⇒ không có thẻ <a>', () => {
    const { container } = renderWith(Component, { items: [{ title: 'A' }] });
    expect(container.querySelector('a')).toBeNull();
  });
});

describe('khác nhau giữa hai variant', () => {
  it('Steps01 xếp dọc; Steps02 xếp hàng ngang ở màn rộng', () => {
    const props: StepsProps = { items: [{ title: 'A' }, { title: 'B' }] };
    expect(renderWith(Steps01, props).container.querySelector('ol')?.className).toContain('flex-col');
    expect(renderWith(Steps01, props).container.querySelector('ol')?.className).not.toContain('md:flex-row');
    expect(renderWith(Steps02, props).container.querySelector('ol')?.className).toContain('md:flex-row');
  });
});
