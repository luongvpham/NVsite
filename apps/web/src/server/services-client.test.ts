// @vitest-environment node
import http, { type IncomingHttpHeaders, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { server as mswServer } from '../test/msw-server';
import { LruCache } from './lru';
import { createServicesClient, EMPTY_SERVICES, type CachedServices } from './services-client';
import { SiteDataError, SiteFetchError } from './site-client';

/** CATALOG-001 F5: client `GET /api/site/services` — Node http server THẬT (như site-client.test.ts) để thấy header rời process. */

beforeAll(() => {
  mswServer.close();
});

const ID = '3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7b';
const body = (createdAt = '2026-01-01T00:00:00+00:00') => ({
  groups: [],
  services: [
    {
      id: ID,
      groupId: null,
      name: 'Massage',
      slug: 'massage',
      shortDescription: null,
      description: null,
      priceFrom: 100000,
      priceTo: null,
      priceNote: null,
      durationMinutes: null,
      image: null,
      isFeatured: false,
      sortOrder: 0,
      createdAt,
      detailPage: null,
      status: 'Active',
    },
  ],
});

type Reply = { status: number; body?: unknown; etag?: string };
let srv: http.Server;
let origin: string;
let responder: (req: IncomingMessage) => Reply;
let seen: IncomingHttpHeaders[];
let paths: string[];

beforeAll(async () => {
  srv = http.createServer((req: IncomingMessage, res: ServerResponse) => {
    seen.push(req.headers);
    paths.push(req.url ?? '');
    const r = responder(req);
    const headers: Record<string, string> = { 'Cache-Control': 'no-cache' };
    if (r.etag) headers.ETag = r.etag;
    if (r.body !== undefined) headers['Content-Type'] = 'application/json';
    res.writeHead(r.status, headers);
    res.end(r.body === undefined ? undefined : JSON.stringify(r.body));
  });
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
});
afterAll(
  () =>
    new Promise<void>((resolve) => {
      srv.close(() => {
        resolve();
      });
    }),
);

let cache: LruCache<string, CachedServices>;
let fetchServices: (host: string) => Promise<unknown>;
beforeEach(() => {
  seen = [];
  paths = [];
  responder = () => ({ status: 200, body: body(), etag: '"e1"' });
  cache = new LruCache(200);
  fetchServices = createServicesClient({ apiOrigin: origin, cache }).fetchServices;
});

describe('services-client', () => {
  it('GET /api/site/services với Host đã chuẩn hoá; không Authorization/Cookie', async () => {
    await fetchServices('spa.vsite.local');
    expect(paths[0]).toBe('/api/site/services');
    expect(seen[0]?.host).toBe('spa.vsite.local');
    expect(seen[0]?.authorization).toBeUndefined();
    expect(seen[0]?.cookie).toBeUndefined();
  });

  it('200 nhận createdAt dạng offset .NET (+00:00)', async () => {
    const r = (await fetchServices('spa.vsite.local')) as typeof EMPTY_SERVICES;
    expect(r.services).toHaveLength(1);
  });

  it('ETag ⇒ lưu LRU; lần sau gửi If-None-Match, 304 dùng lại bản giữ', async () => {
    responder = (req) =>
      req.headers['if-none-match'] === '"e1"' ? { status: 304, etag: '"e1"' } : { status: 200, body: body(), etag: '"e1"' };
    const first = await fetchServices('spa.vsite.local');
    const second = await fetchServices('spa.vsite.local');
    expect(seen[1]?.['if-none-match']).toBe('"e1"');
    expect(second).toBe(first);
  });

  it('không có ETag (shop tạm ngưng: 200 rỗng) ⇒ không cache', async () => {
    responder = () => ({ status: 200, body: { groups: [], services: [] } });
    expect(await fetchServices('spa.vsite.local')).toEqual(EMPTY_SERVICES);
    expect(cache.size).toBe(0);
    await fetchServices('spa.vsite.local');
    expect(seen[1]?.['if-none-match']).toBeUndefined();
  });

  it('404 SITE_NOT_FOUND ⇒ rỗng và xoá LRU; 404 lạ ⇒ lỗi', async () => {
    await fetchServices('spa.vsite.local');
    expect(cache.size).toBe(1);
    responder = () => ({ status: 404, body: { error_code: 'SITE_NOT_FOUND' } });
    expect(await fetchServices('spa.vsite.local')).toEqual(EMPTY_SERVICES);
    expect(cache.size).toBe(0);
    responder = () => ({ status: 404, body: { error_code: 'OTHER' } });
    await expect(fetchServices('spa.vsite.local')).rejects.toBeInstanceOf(SiteFetchError);
  });

  it('5xx ⇒ SiteFetchError; dữ liệu sai contract ⇒ SiteDataError, không cache', async () => {
    responder = () => ({ status: 500 });
    await expect(fetchServices('spa.vsite.local')).rejects.toBeInstanceOf(SiteFetchError);
    responder = () => ({ status: 200, body: { nope: true }, etag: '"x"' });
    await expect(fetchServices('spa.vsite.local')).rejects.toBeInstanceOf(SiteDataError);
    expect(cache.size).toBe(0);
  });
});
