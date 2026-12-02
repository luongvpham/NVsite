import '@tanstack/react-start/server-only';
import { createApiClient, getPublicServiceBindingDataResponse } from '@vsite/api-sdk';
import type { ServiceBindingData } from '@vsite/builder-components';
import { z } from 'zod';
import { readApiOrigin } from './env';
import { LruCache } from './lru';
import { SITE_FETCH_TIMEOUT_MS, SITE_NOT_FOUND, SiteDataError, SiteFetchError } from './site-client';

/**
 * Đọc dữ liệu dịch vụ bind SỐNG từ BE `GET /api/site/services` (CATALOG-001 F5, #119). Cùng quy ước với `site-client.ts`:
 * tenant chỉ theo header `Host` đã chuẩn hoá (key LRU), axios riêng cho từng request, không Authorization/Cookie.
 *
 * - ETag/304: LRU giữ `{ etag, data }` theo host, gửi `If-None-Match`. **Không có ETag ⇒ không cache** (shop tạm ngưng trả
 *   200 rỗng không ETag — dữ liệu trạng thái shop không được lọt vào LRU).
 * - Shop đóng (404 `SITE_NOT_FOUND`) ⇒ xoá mục LRU, trả rỗng.
 * - Lỗi mạng/5xx/dữ liệu sai contract ⇒ ném `SiteFetchError`/`SiteDataError`; NGƯỜI GỌI coi như rỗng (G5) — dữ liệu phụ
 *   không làm sập trang.
 */

export interface CachedServices {
  readonly etag: string;
  readonly data: ServiceBindingData;
}

export const EMPTY_SERVICES: ServiceBindingData = { groups: [], services: [] };

/**
 * Vỏ = schema sinh từ contract, chỉ nới `createdAt` nhận offset (`+00:00`) — cùng lý do override `publishedAt` ở
 * `site-client.ts` (Orval zod mặc định chỉ nhận `Z`).
 */
const servicesEnvelope = getPublicServiceBindingDataResponse.extend({
  services: z.array(
    getPublicServiceBindingDataResponse.shape.services.element.extend({ createdAt: z.string().datetime({ offset: true }) }),
  ),
});

export interface ServicesClientDeps {
  readonly apiOrigin: string;
  readonly cache: LruCache<string, CachedServices>;
  readonly timeoutMs?: number;
}

export interface ServicesClient {
  /** `host` phải là host đã chuẩn hoá từ `resolveSiteHost` — cùng giá trị gửi cho `fetchSite`. */
  readonly fetchServices: (host: string) => Promise<ServiceBindingData>;
}

function errorCodeOf(body: unknown): unknown {
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>).error_code : undefined;
}

export function createServicesClient(deps: ServicesClientDeps): ServicesClient {
  const { apiOrigin, cache, timeoutMs = SITE_FETCH_TIMEOUT_MS } = deps;

  async function fetchServices(host: string): Promise<ServiceBindingData> {
    if (host === '') throw new TypeError('services-client: host rỗng.');

    const cached = cache.get(host);
    const client = createApiClient({ baseURL: apiOrigin, headers: { Host: host } });

    let response;
    try {
      response = await client.get<unknown>('/api/site/services', {
        validateStatus: (s) => s === 200 || s === 304 || s === 404,
        timeout: timeoutMs,
        maxRedirects: 0,
        proxy: false,
        headers: cached ? { 'If-None-Match': cached.etag } : undefined,
      });
    } catch (cause) {
      throw new SiteFetchError('Không tải được dữ liệu dịch vụ.', { cause });
    }

    if (response.status === 304) {
      if (!cached) throw new SiteFetchError('BE trả 304 nhưng không có bản đã giữ.');
      return cached.data;
    }

    if (response.status === 404) {
      cache.delete(host);
      if (errorCodeOf(response.data) !== SITE_NOT_FOUND) {
        throw new SiteFetchError('BE trả 404 không rõ nguồn.', { cause: response.data });
      }
      return EMPTY_SERVICES;
    }

    const parsed = servicesEnvelope.safeParse(response.data);
    if (!parsed.success) {
      cache.delete(host);
      throw new SiteDataError('Dữ liệu dịch vụ không hợp lệ.', { cause: parsed.error });
    }
    const data: ServiceBindingData = parsed.data;

    const etagHeader: unknown = response.headers.etag;
    const etag = typeof etagHeader === 'string' && etagHeader !== '' ? etagHeader : null;
    if (etag === null) cache.delete(host);
    else cache.set(host, { etag, data });
    return data;
  }

  return { fetchServices };
}

export const SERVICES_CACHE_MAX_ENTRIES = 200;

/** LRU mặc định cấp process cho production (cùng cỡ với `siteCache`). */
export const servicesCache = new LruCache<string, CachedServices>(SERVICES_CACHE_MAX_ENTRIES);

export function fetchPublicServices(host: string): Promise<ServiceBindingData> {
  return createServicesClient({ apiOrigin: readApiOrigin(), cache: servicesCache }).fetchServices(host);
}
