import { describe, expect, it } from 'vitest';
import { isResolvedEmpty, pruneBindingData, resolveBinding } from './resolve-binding';
import type { BindingService, BindingServiceGroup, ServiceBindingData } from './types';

const ctx = { shopId: 's1', locale: 'vi' };

const svc = (id: string, over: Partial<BindingService> = {}): BindingService => ({
  id,
  groupId: null,
  name: `Dịch vụ ${id}`,
  slug: id,
  shortDescription: null,
  description: null,
  priceFrom: null,
  priceTo: null,
  priceNote: null,
  durationMinutes: null,
  image: null,
  isFeatured: false,
  sortOrder: 0,
  createdAt: '2026-01-01T00:00:00Z',
  detailPage: null,
  status: 'Active',
  ...over,
});
const grp = (id: number, sortOrder = 0): BindingServiceGroup => ({
  id,
  name: `Nhóm ${id}`,
  slug: `g${id}`,
  description: null,
  image: null,
  sortOrder,
});

const ids = (r: ReturnType<typeof resolveBinding>): string[] =>
  r.source === 'Service' ? r.services.map((s) => s.id) : r.groups.map((g) => String(g.id));

const data: ServiceBindingData = {
  groups: [grp(1, 2), grp(2, 1)],
  services: [
    svc('a', { sortOrder: 2, groupId: 1, priceFrom: 300, createdAt: '2026-03-01T00:00:00Z' }),
    svc('b', { sortOrder: 1, groupId: 1, priceFrom: 100, createdAt: '2026-01-01T00:00:00Z' }),
    svc('c', { sortOrder: 3, groupId: 2, createdAt: '2026-02-01T00:00:00Z' }),
    svc('d', { sortOrder: 4, groupId: 99, priceTo: 50, createdAt: '2026-04-01T00:00:00Z' }),
  ],
};

describe('resolveBinding', () => {
  it('mặc định SortOrder, take vắng = tất cả', () => {
    expect(ids(resolveBinding({ source: 'Service' }, data, ctx))).toEqual(['b', 'a', 'c', 'd']);
  });

  it('groupId null ≡ vắng = tất cả', () => {
    expect(ids(resolveBinding({ source: 'Service', groupId: null }, data, ctx))).toEqual(['b', 'a', 'c', 'd']);
  });

  it('lọc theo groupId; nhóm không tồn tại ⇒ rỗng, không thành "tất cả"', () => {
    expect(ids(resolveBinding({ source: 'Service', groupId: 1 }, data, ctx))).toEqual(['b', 'a']);
    const r = resolveBinding({ source: 'Service', groupId: 12345 }, data, ctx);
    expect(ids(r)).toEqual([]);
    expect(isResolvedEmpty(r)).toBe(true);
  });

  it('dịch vụ của nhóm ẩn (không có trong groups) vẫn ra', () => {
    expect(ids(resolveBinding({ source: 'Service', groupId: 99 }, data, ctx))).toEqual(['d']);
  });

  it('Newest: createdAt giảm dần', () => {
    expect(ids(resolveBinding({ source: 'Service', sort: 'Newest' }, data, ctx))).toEqual(['d', 'a', 'c', 'b']);
  });

  it('take cắt sau khi sắp xếp', () => {
    expect(ids(resolveBinding({ source: 'Service', sort: 'Newest', take: 2 }, data, ctx))).toEqual(['d', 'a']);
  });

  it('R11 PriceAsc: priceFrom ?? priceTo, không giá xếp cuối, hoà theo SortOrder rồi id', () => {
    const d: ServiceBindingData = {
      groups: [],
      services: [
        svc('n1', { sortOrder: 1 }),
        svc('only-to', { sortOrder: 5, priceTo: 80 }),
        svc('t2', { sortOrder: 2, priceFrom: 100 }),
        svc('t1', { sortOrder: 1, priceFrom: 100, priceTo: 500 }),
        svc('t1b', { sortOrder: 1, priceFrom: 100 }),
        svc('n0', { sortOrder: 0 }),
      ],
    };
    expect(ids(resolveBinding({ source: 'Service', sort: 'PriceAsc' }, d, ctx))).toEqual([
      'only-to',
      't1',
      't1b',
      't2',
      'n0',
      'n1',
    ]);
  });

  it('ServiceGroup bỏ qua groupId và PriceAsc (coi như SortOrder)', () => {
    const r = resolveBinding({ source: 'ServiceGroup', groupId: 1, sort: 'PriceAsc' }, data, ctx);
    expect(r.source).toBe('ServiceGroup');
    expect(ids(r)).toEqual(['2', '1']);
    expect(ids(resolveBinding({ source: 'ServiceGroup', take: 1 }, data, ctx))).toEqual(['2']);
  });

  it('serviceId: đúng một dịch vụ; mất ⇒ rỗng', () => {
    expect(ids(resolveBinding({ source: 'Service', serviceId: 'c' }, data, ctx))).toEqual(['c']);
    expect(isResolvedEmpty(resolveBinding({ source: 'Service', serviceId: 'zzz' }, data, ctx))).toBe(true);
  });

  it('thiếu binding hoặc data ⇒ rỗng', () => {
    expect(isResolvedEmpty(resolveBinding(undefined, data, ctx))).toBe(true);
    expect(isResolvedEmpty(resolveBinding({ source: 'Service' }, undefined, ctx))).toBe(true);
    expect(isResolvedEmpty(resolveBinding({ source: 'ServiceGroup' }, null, ctx))).toBe(true);
  });
});

describe('pruneBindingData', () => {
  const bindings = [
    { source: 'Service', groupId: 1, sort: 'PriceAsc', take: 1 },
    { source: 'Service', serviceId: 'c' },
    { source: 'ServiceGroup', take: 1 },
    { source: 'Service', take: 2 },
  ] as const;
  const tree = {
    type: 'Page',
    children: [
      { type: 'Section', props: {}, children: [{ type: 'ServiceGrid', props: { source: bindings[0] } }] },
      { type: 'ServiceHighlight', props: { source: bindings[1] } },
      { type: 'ServiceGrid', props: { source: bindings[2] } },
      { type: 'ServiceGrid', props: { source: bindings[3] } },
      { type: 'Hero', props: { source: { source: 'Service' } } },
    ],
  };

  it('resolve trên dữ liệu đã cắt ⇒ cùng kết quả như trên dữ liệu đầy đủ', () => {
    const pruned = pruneBindingData(tree, data, ctx);
    for (const b of bindings) {
      expect(resolveBinding(b, pruned, ctx)).toEqual(resolveBinding(b, data, ctx));
    }
    // b (nhóm 1, rẻ nhất) + c (Highlight) + a (take 2 của lưới thứ tư); d không khối nào dùng ⇒ không được lọt.
    expect(pruned.services.map((s) => s.id)).toEqual(['a', 'b', 'c']);
    expect(pruned.groups.map((g) => g.id)).toEqual([2]);
  });

  it('ServiceHighlight thiếu serviceId ⇒ không mang dịch vụ nào (không rơi về "tất cả")', () => {
    for (const source of [{ source: 'Service' }, { source: 'Service', serviceId: '' }, undefined]) {
      const pruned = pruneBindingData({ type: 'ServiceHighlight', props: { source } }, data, ctx);
      expect(pruned).toEqual({ groups: [], services: [] });
    }
  });

  it('R14: tree không có khối dịch vụ ⇒ không mang item nào', () => {
    const pruned = pruneBindingData({ type: 'Page', children: [{ type: 'Hero', props: {} }] }, data, ctx);
    expect(pruned).toEqual({ groups: [], services: [] });
  });
});
