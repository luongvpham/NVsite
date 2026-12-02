import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import type { BindingService, ServiceBindingData } from '../binding/types';
import ServiceGrid01 from './ServiceGrid01';
import ServiceHighlight01 from '../service-highlight/ServiceHighlight01';

const svc = (id: string, over: Partial<BindingService> = {}): BindingService => ({
  id,
  groupId: null,
  name: `Dịch vụ ${id}`,
  slug: id,
  shortDescription: null,
  description: null,
  priceFrom: 200000,
  priceTo: null,
  priceNote: null,
  durationMinutes: null,
  image: {
    assetId: `asset-${id}`,
    altText: null,
    derivatives: [
      { id: `d-${id}-800`, preset: '800x600,cover', storageKey: `shop/${id}-800.webp`, width: 800, height: 600 },
      { id: `d-${id}-200`, preset: '200x200,cover', storageKey: `shop/${id}-200.webp`, width: 200, height: 200 },
    ],
  },
  isFeatured: false,
  sortOrder: 0,
  createdAt: '2026-01-01T00:00:00Z',
  detailPage: null,
  status: 'Active',
  ...over,
});

const data: ServiceBindingData = {
  groups: [{ id: 1, name: 'Massage', slug: 'massage', description: 'Các liệu trình', image: null, sortOrder: 0 }],
  services: [
    svc('a'),
    svc('b', { status: 'Draft', detailPage: { pageId: 'p1' } }),
    svc('c', { detailPage: { pageId: 'gone' }, image: null }),
  ],
};

const ctxValue = (over: Partial<RenderContextValue> = {}): Partial<RenderContextValue> => ({
  bindingData: data,
  ...over,
});

describe('ServiceGrid01', () => {
  it('render dịch vụ từ bindingData, ảnh qua resolveImage đúng preset, giá', () => {
    const { container } = render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceGrid01 heading="Dịch vụ" source={{ source: 'Service', take: 6 }} showPrice columns={3} />
      </RenderContextProvider>,
    );
    expect(screen.getByText('Dịch vụ a')).toBeInTheDocument();
    expect(screen.getAllByText('Từ 200.000đ')).toHaveLength(3);
    const imgs = container.querySelectorAll('img');
    expect(imgs).toHaveLength(2); // c không có ảnh
    expect(imgs[0]).toHaveAttribute('src', '/media/shop/a-800.webp');
  });

  it('ẩn giá khi showPrice = false', () => {
    render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceGrid01 source={{ source: 'Service' }} showPrice={false} />
      </RenderContextProvider>,
    );
    expect(screen.queryByText('Từ 200.000đ')).toBeNull();
  });

  it('ca Draft: hiện nhãn "Nháp"', () => {
    render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceGrid01 source={{ source: 'Service' }} />
      </RenderContextProvider>,
    );
    expect(screen.getAllByText('Nháp')).toHaveLength(1);
  });

  it('link chi tiết chỉ khi trang còn tồn tại (resolveUrl ≠ "#")', () => {
    const resolveUrl: RenderContextValue['resolveUrl'] = (l) =>
      l.kind === 'page' && l.pageId === 'p1' ? '/chi-tiet' : '#';
    render(
      <RenderContextProvider value={ctxValue({ resolveUrl })}>
        <ServiceGrid01 source={{ source: 'Service' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByRole('link', { name: 'Dịch vụ b' })).toHaveAttribute('href', '/chi-tiet');
    expect(screen.queryByRole('link', { name: 'Dịch vụ c' })).toBeNull();
  });

  it('nguồn ServiceGroup render nhóm', () => {
    render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceGrid01 source={{ source: 'ServiceGroup' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByText('Massage')).toBeInTheDocument();
    expect(screen.queryByText('Dịch vụ a')).toBeNull();
  });

  it('ca rỗng: site công khai trả null', () => {
    const { container } = render(
      <RenderContextProvider value={{ bindingData: { groups: [], services: [] } }}>
        <ServiceGrid01 heading="Dịch vụ" source={{ source: 'Service' }} />
      </RenderContextProvider>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('ca rỗng: editor hiện khung gợi ý', () => {
    render(
      <RenderContextProvider value={{ editing: true }}>
        <ServiceGrid01 source={{ source: 'Service' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByRole('note')).toBeInTheDocument();
  });

  it('SSR ↔ CSR: hydrate HTML server không lệch (không cảnh báo hydration)', () => {
    const tree = (
      <RenderContextProvider value={ctxValue()}>
        <ServiceGrid01 heading="Dịch vụ" source={{ source: 'Service', take: 2 }} showPrice columns={2} />
      </RenderContextProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(tree);
    const errors: unknown[][] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args);
    });
    act(() => {
      hydrateRoot(container, tree);
    });
    spy.mockRestore();
    expect(errors).toEqual([]);
    expect(container.querySelectorAll('article')).toHaveLength(2);
  });
});

describe('ServiceHighlight01', () => {
  it('hiện dịch vụ được chọn', () => {
    render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceHighlight01 source={{ source: 'Service', serviceId: 'a' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Dịch vụ a' })).toBeInTheDocument();
    expect(screen.getByText('Từ 200.000đ')).toBeInTheDocument();
  });

  it('dịch vụ đã xoá: site ẩn khối, editor hiện gợi ý', () => {
    const { container } = render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceHighlight01 source={{ source: 'Service', serviceId: 'nope' }} />
      </RenderContextProvider>,
    );
    expect(container).toBeEmptyDOMElement();

    render(
      <RenderContextProvider value={ctxValue({ editing: true })}>
        <ServiceHighlight01 source={{ source: 'Service', serviceId: 'nope' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByRole('note')).toBeInTheDocument();
  });

  it('thiếu serviceId: site ẩn khối (không hiện dịch vụ đầu tiên), editor hiện gợi ý', () => {
    const { container } = render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceHighlight01 source={{ source: 'Service' }} />
      </RenderContextProvider>,
    );
    expect(container).toBeEmptyDOMElement();

    render(
      <RenderContextProvider value={ctxValue({ editing: true })}>
        <ServiceHighlight01 source={{ source: 'Service' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByRole('note')).toBeInTheDocument();
  });

  it('Draft có nhãn "Nháp"', () => {
    render(
      <RenderContextProvider value={ctxValue()}>
        <ServiceHighlight01 source={{ source: 'Service', serviceId: 'b' }} />
      </RenderContextProvider>,
    );
    expect(screen.getByText('Nháp')).toBeInTheDocument();
  });

  it('mô tả HTML được sanitize lại', () => {
    const d: ServiceBindingData = {
      groups: [],
      services: [svc('x', { description: '<p>ok</p><script>alert(1)</script>' })],
    };
    const { container } = render(
      <RenderContextProvider value={{ bindingData: d }}>
        <ServiceHighlight01 source={{ source: 'Service', serviceId: 'x' }} />
      </RenderContextProvider>,
    );
    expect(container.querySelector('script')).toBeNull();
    expect(screen.getByText('ok')).toBeInTheDocument();
  });
});
