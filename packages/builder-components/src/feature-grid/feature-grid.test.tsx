import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { FeatureGridProps } from '../../generated/component-types';
import manifest from '../../registry/feature-grid.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import FeatureGrid01 from './FeatureGrid01';
import FeatureGrid02 from './FeatureGrid02';
import FeatureGrid03 from './FeatureGrid03';

const VARIANTS: [string, ComponentType<FeatureGridProps>][] = [
  ['FeatureGrid01', FeatureGrid01],
  ['FeatureGrid02', FeatureGrid02],
  ['FeatureGrid03', FeatureGrid03],
];

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(Component: ComponentType<FeatureGridProps>, props: FeatureGridProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith(Component, {}).container.innerHTML).toBe('');
    expect(renderWith(Component, { heading: 'Vì sao chọn', items: [] }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith(Component, {}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('0 item: editor vẫn hiện tiêu đề + giới thiệu đã gõ phía trên khung gợi ý (F1 review, F6)', () => {
    const { getByRole, container } = renderWith(
      Component,
      { heading: 'Vì sao chọn', intro: 'Ba lý do', items: [] },
      { editing: true },
    );
    expect(getByRole('heading', { name: 'Vì sao chọn' })).toBeInTheDocument();
    expect(container.textContent).toContain('Ba lý do');
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('item thiếu title: site bỏ item; còn 0 item ⇒ không render khối (R2)', () => {
    const { container } = renderWith(Component, {
      heading: 'Vì sao chọn',
      items: [{ title: 'Sạch sẽ' }, { description: 'Không tiêu đề' }, { title: '   ' }],
    });
    expect(container.querySelectorAll('article')).toHaveLength(1);
    expect(container.textContent).not.toContain('Không tiêu đề');

    const none = renderWith(Component, { heading: 'Vì sao chọn', items: [{ description: 'Không tiêu đề' }] });
    expect(none.container.innerHTML).toBe('');
  });

  it('item thiếu title: editor vẫn hiện item với chữ gợi ý (R2)', () => {
    const { container } = renderWith(
      Component,
      { items: [{ title: 'Sạch sẽ' }, { description: 'Không tiêu đề' }] },
      { editing: true },
    );
    expect(container.querySelectorAll('article')).toHaveLength(2);
    expect(container.textContent).toContain('Chưa có tiêu đề');
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('richText (intro, description) sanitize theo profile inline: lọc <script> và thẻ ngoài profile', () => {
    const { container } = renderWith(Component, {
      intro: '<h2>Lớn</h2><strong>Đậm</strong><script>alert(1)</script>',
      items: [{ title: 'A', description: '<p>Đoạn</p><em>Nghiêng</em><img src="x" onerror="alert(1)">' }],
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img[onerror]')).toBeNull();
    expect(container.querySelector('h2')).toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('Đậm');
    expect(container.querySelector('em')?.textContent).toBe('Nghiêng');
    expect(container.textContent).toContain('Lớn');
  });

  it('link của item qua ctx.resolveUrl', () => {
    const resolveUrl: RenderContextValue['resolveUrl'] = (link) => (link.kind === 'page' ? `/p/${link.pageId}` : '#x');
    const { container } = renderWith(
      Component,
      { items: [{ title: 'Có link', link: { kind: 'page', pageId: 'p1' } }, { title: 'Không link' }] },
      { resolveUrl },
    );
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]?.getAttribute('href')).toBe('/p/p1');
    expect(anchors[0]?.textContent).toBe('Có link');
  });

  it('columns là chuỗi select → lưới theo bề rộng KHỐI (container query, R5); giá trị lạ về mặc định 3', () => {
    const grid = (columns: unknown) =>
      renderWith(Component, { items: [{ title: 'A' }], columns: columns as FeatureGridProps['columns'] }).container.querySelector(
        '[data-grid]',
      )?.className;
    expect(grid('2')).toContain('@xl:grid-cols-2');
    expect(grid('4')).toContain('@5xl:grid-cols-4');
    expect(grid(undefined)).toContain('@3xl:grid-cols-3');
    expect(grid('7')).toContain('@3xl:grid-cols-3');
    for (const c of ['2', '3', '4']) expect(grid(c)).not.toMatch(/(^|\s)(md|lg):/);
  });
});

describe('FeatureGrid01 — biểu tượng', () => {
  it('icon trong bộ ⇒ vẽ svg; không vẽ ảnh của item (R5)', () => {
    const { container } = renderWith(FeatureGrid01, {
      items: [{ icon: 'Leaf', title: 'Thảo dược', image: { imageId: 'img-1' } }],
    });
    expect(container.querySelector('article svg')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('icon lạ (dữ liệu cũ) không ném lỗi, chỉ bỏ icon (R4)', () => {
    const { container } = renderWith(FeatureGrid01, {
      items: [
        { icon: 'NotARealIcon', title: 'A' },
        { icon: 'constructor', title: 'B' },
      ],
    });
    expect(container.querySelectorAll('article')).toHaveLength(2);
    expect(container.querySelector('svg')).toBeNull();
  });
});

describe('FeatureGrid02 — ảnh', () => {
  it('ảnh qua ctx.resolveImage đúng preset manifest; bỏ qua icon (R5)', () => {
    const calls: [string, string][] = [];
    const resolveImage: RenderContextValue['resolveImage'] = (id, preset) => {
      calls.push([id, preset]);
      return `/media/${id}`;
    };
    const { container } = renderWith(
      FeatureGrid02,
      { items: [{ icon: 'Leaf', title: 'Phòng', image: { imageId: 'img-1', alt: 'Phòng xông' } }, { title: 'Không ảnh' }] },
      { resolveImage },
    );
    expect(calls).toEqual([['img-1', manifest.props.items.itemProps.image.preset]]);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/media/img-1');
    expect(img?.getAttribute('alt')).toBe('Phòng xông');
    expect(container.querySelector('svg')).toBeNull();
  });
});

describe('FeatureGrid03 — ảnh tròn nổi (WEBSITE-014)', () => {
  const withImage = { title: 'Phòng', description: 'Mô tả', image: { imageId: 'img-1' } };

  it('ảnh tròn qua đúng preset manifest, đứng trước tiêu đề; alt thiếu ⇒ tiêu đề; không vẽ icon', () => {
    const calls: [string, string][] = [];
    const resolveImage: RenderContextValue['resolveImage'] = (id, preset) => {
      calls.push([id, preset]);
      return `/media/${id}`;
    };
    const { container } = renderWith(FeatureGrid03, { items: [{ ...withImage, icon: 'Leaf' }] }, { resolveImage });
    expect(calls).toEqual([['img-1', manifest.props.items.itemProps.image.preset]]);
    const img = container.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('alt')).toBe('Phòng');
    expect(img.parentElement?.className).toContain('rounded-full');
    expect(img.parentElement?.className).toContain('aspect-square');
    expect(img.compareDocumentPosition(container.querySelector('h3') as Element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('đầu khối và tiêu đề thẻ căn giữa, mô tả không căn giữa', () => {
    const { container } = renderWith(FeatureGrid03, { heading: 'Vì sao', items: [withImage] });
    expect(container.querySelector('h2')?.parentElement?.className).toContain('text-center');
    expect(container.querySelector('h3')?.parentElement?.className).toContain('text-center');
    expect(container.querySelector('article p')?.closest('.text-center')).toBeNull();
  });

  it('đường kẻ trang trí chỉ có khi thẻ có mô tả còn chữ', () => {
    const { container } = renderWith(FeatureGrid03, {
      items: [withImage, { title: 'Không mô tả' }, { title: 'Mô tả rỗng', description: '<strong> </strong>' }],
    });
    const rules = container.querySelectorAll('[data-vs-card-rule]');
    expect(rules).toHaveLength(1);
    expect(rules[0]?.getAttribute('aria-hidden')).toBe('true');
  });

  it('có ít nhất một ảnh ⇒ mọi thẻ chừa cùng khoảng trên (thẳng hàng); không ảnh nào ⇒ không chừa', () => {
    const slots = (items: FeatureGridProps['items'], editing = false) =>
      [...renderWith(FeatureGrid03, { items }, { editing }).container.querySelectorAll('article')].map(
        (a) => a.parentElement?.className ?? '',
      );
    const mixed = slots([withImage, { title: 'Không ảnh' }]);
    expect(mixed).toHaveLength(2);
    for (const cls of mixed) expect(cls).toContain('pt-16');
    // Cột `minmax(0,1fr)`: chuỗi dài không dấu cách trong thẻ không nới ô ra ngoài lưới.
    for (const cls of mixed) expect(cls).toContain('grid-cols-1');
    for (const cls of slots([{ title: 'A' }, { title: 'B' }])) expect(cls).not.toContain('pt-16');
    // Ảnh của thẻ bị site bỏ (thiếu tiêu đề) không tính; editor vẫn vẽ thẻ đó nên có chừa.
    expect(slots([{ title: 'A' }, { image: { imageId: 'img-1' } }]).join()).not.toContain('pt-16');
    expect(slots([{ title: 'A' }, { image: { imageId: 'img-1' } }], true).join()).toContain('pt-16');
  });

  it('thiếu ảnh: editor không vẽ ô giữ chỗ', () => {
    const { container } = renderWith(FeatureGrid03, { items: [{ title: 'A' }] }, { editing: true });
    expect(container.querySelector('[data-vs-media-placeholder]')).toBeNull();
  });

  it('thẻ đổ bóng khi trỏ/focus; FeatureGrid01/02 thì không', () => {
    const card = (C: ComponentType<FeatureGridProps>) =>
      renderWith(C, { items: [withImage] }).container.querySelector('article')?.className;
    expect(card(FeatureGrid03)).toContain('hover:[box-shadow:');
    expect(card(FeatureGrid01)).not.toContain('hover:');
    expect(card(FeatureGrid02)).not.toContain('hover:');
  });
});

describe.each(VARIANTS)('%s — khung giao diện (WEBSITE-010 T6)', (_key, Component) => {
  const props: FeatureGridProps = {
    heading: 'Vì sao chọn',
    intro: 'Ba lý do',
    items: [{ title: 'Sạch sẽ', icon: 'Leaf', image: { imageId: 'img-1' }, description: 'Mô tả' }],
  };

  it('thẻ dùng token theme qua class vs-* (viền, nền, bo góc, bóng)', () => {
    const card = renderWith(Component, props).container.querySelector('article');
    // Viền/bo góc/bóng qua biến recipe của Card (WEBSITE-011 T4), fallback = token theme.
    for (const cls of ['var(--vs-color-border,#e5e7eb)', 'bg-vs-surface', 'var(--vs-radius,0.5rem)', 'var(--vs-shadow,']) expect(card?.className).toContain(cls);
  });

  it('tiêu đề khối h2 + tiêu đề thẻ h3, font heading, xuống dòng được (R4)', () => {
    const { container } = renderWith(Component, props);
    expect(container.querySelector('h2')?.className).toContain('text-vs-h2');
    expect(container.querySelector('h3')?.className).toContain('text-vs-h3');
    expect(container.querySelector('h3')?.className).toContain('wrap-anywhere');
  });

  it('layout không còn class md:/lg:/sm: theo cửa sổ (R5)', () => {
    expect(renderWith(Component, props).container.innerHTML).not.toMatch(/class="[^"]*(?<![@\w])(sm|md|lg|xl):/);
  });
});
