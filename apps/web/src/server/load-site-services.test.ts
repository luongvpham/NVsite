// @vitest-environment node
import type { ServiceBindingData, SiteSnapshot } from '@vsite/builder-components';
import { describe, expect, it, vi } from 'vitest';
import { loadSiteForHost, SiteLoaderKind, type LoadSiteDeps } from './load-site-core';
import { SiteResultKind, type SiteResult } from './site-client';

/** CATALOG-001 F5: loader gọi dữ liệu dịch vụ chỉ khi cần, chỉ mang item được dùng (R14), lỗi ⇒ rỗng (G5). */

const svc = (id: string, sortOrder: number) => ({
  id,
  groupId: null,
  name: id,
  slug: id,
  shortDescription: null,
  description: null,
  priceFrom: 100,
  priceTo: null,
  priceNote: null,
  durationMinutes: null,
  image: null,
  isFeatured: false,
  sortOrder,
  createdAt: '2026-01-01T00:00:00Z',
  detailPage: null,
  status: 'Active' as const,
});
const ALL: ServiceBindingData = { groups: [], services: [svc('a', 1), svc('b', 2), svc('c', 3)] };

const snapshot = (tree: unknown) =>
  ({
    schemaVersion: 1,
    pages: [{ id: 'p1', slug: '', systemType: null, tree }],
  }) as unknown as SiteSnapshot;
const result = (tree: unknown): SiteResult => ({
  kind: SiteResultKind.Site,
  shop: { name: 'Spa', logoUrl: null },
  snapshot: snapshot(tree),
  etag: '"e"',
  publishedAt: '2026-11-01T10:00:00+00:00',
});

const withBlock = {
  type: 'Page',
  children: [{ type: 'Section', children: [{ type: 'ServiceGrid', props: { source: { source: 'Service', take: 2 } } }] }],
};
const withoutBlock = { type: 'Page', children: [{ type: 'Hero', props: {} }] };

function deps(res: SiteResult, fetchServices?: LoadSiteDeps['fetchServices']) {
  const logError = vi.fn();
  const d: LoadSiteDeps = {
    rootDomain: 'vsite.vn',
    origin: 'https://spa.vsite.vn',
    fetchSite: () => Promise.resolve(res),
    fetchServices,
    now: () => new Date('2026-06-01T00:00:00Z'),
    logError,
  };
  return { d, logError };
}

const dataOf = (o: Awaited<ReturnType<typeof loadSiteForHost>>) => {
  if (o.data.kind !== SiteLoaderKind.Site) throw new Error('không phải site');
  return o.data.bindingData;
};

describe('loadSiteForHost — dữ liệu dịch vụ (CATALOG-001 F5)', () => {
  it('trang có khối: chỉ mang item khối dùng (take 2 ⇒ a, b), gọi BE với host đã chuẩn hoá', async () => {
    const fetchServices = vi.fn(() => Promise.resolve(ALL));
    const { d } = deps(result(withBlock), fetchServices);
    const out = await loadSiteForHost('spa.vsite.vn', '/', d);
    expect(fetchServices).toHaveBeenCalledWith('spa.vsite.vn');
    expect(dataOf(out).services.map((s) => s.id)).toEqual(['a', 'b']);
  });

  it('R14: trang không có khối dịch vụ ⇒ không gọi BE, loader data không mang item nào', async () => {
    const fetchServices = vi.fn(() => Promise.resolve(ALL));
    const { d } = deps(result(withoutBlock), fetchServices);
    const out = await loadSiteForHost('spa.vsite.vn', '/', d);
    expect(fetchServices).not.toHaveBeenCalled();
    expect(dataOf(out)).toEqual({ groups: [], services: [] });
    expect(JSON.stringify(out.data)).not.toContain('"services":[{');
  });

  it('G5: lỗi bind không làm hỏng trang — vẫn 200, dữ liệu rỗng, có log', async () => {
    const fetchServices = vi.fn(() => Promise.reject(new Error('BE chết http://10.0.0.5')));
    const { d, logError } = deps(result(withBlock), fetchServices);
    const out = await loadSiteForHost('spa.vsite.vn', '/', d);
    expect(out.status).toBe(200);
    expect(dataOf(out)).toEqual({ groups: [], services: [] });
    expect(logError).toHaveBeenCalledOnce();
    expect(JSON.stringify(out.data)).not.toContain('10.0.0.5');
  });

  it('không truyền fetchServices ⇒ rỗng', async () => {
    const { d } = deps(result(withBlock));
    expect(dataOf(await loadSiteForHost('spa.vsite.vn', '/', d))).toEqual({ groups: [], services: [] });
  });
});
