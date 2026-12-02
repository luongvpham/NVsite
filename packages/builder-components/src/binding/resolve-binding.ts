import type {
  BindingResolveContext,
  BindingService,
  BindingServiceGroup,
  ServiceBindingData,
  ServiceBindingValue,
} from './types';
import { EMPTY_BINDING_DATA } from './types';

export type ResolvedBinding =
  | { source: 'Service'; services: BindingService[] }
  | { source: 'ServiceGroup'; groups: BindingServiceGroup[] };

const cmp = (a: string | number, b: string | number): number => (a < b ? -1 : a > b ? 1 : 0);

/** Thứ tự mặc định của BE: sortOrder → createdAt → id. */
function bySortOrder(a: BindingService, b: BindingService): number {
  return cmp(a.sortOrder, b.sortOrder) || cmp(a.createdAt, b.createdAt) || cmp(a.id, b.id);
}

/** Khoá giá: `priceFrom ?? priceTo`; không có giá → null (xếp cuối). */
function priceKey(s: BindingService): number | null {
  return s.priceFrom ?? s.priceTo;
}

function byPriceAsc(a: BindingService, b: BindingService): number {
  const ka = priceKey(a);
  const kb = priceKey(b);
  if (ka !== kb) {
    if (ka === null) return 1;
    if (kb === null) return -1;
    return cmp(ka, kb);
  }
  return cmp(a.sortOrder, b.sortOrder) || cmp(a.id, b.id);
}

function byNewest(a: BindingService, b: BindingService): number {
  return cmp(b.createdAt, a.createdAt) || cmp(a.id, b.id);
}

function take<T>(items: T[], n: number | undefined): T[] {
  return n === undefined ? items : items.slice(0, Math.max(0, n));
}

/**
 * Binding Resolver (#119) — thuần, isomorphic (#23). Chữ ký nhận `{ shopId, locale }` (#98) dù hiện chưa dùng:
 * dữ liệu đã theo shop (Host/token) và chưa có overlay `i18n`.
 *
 * - `take` vắng = tất cả; `groupId` null ≡ vắng = tất cả (lọc nhóm không tồn tại ⇒ rỗng, không đổi thành "tất cả").
 * - `ServiceGroup`: bỏ qua `groupId`, `sort` chỉ là `SortOrder`.
 * - `serviceId` (ServiceHighlight): đúng một dịch vụ, thiếu/mất ⇒ rỗng.
 * Nhóm ẩn không có trong `data.groups` nhưng dịch vụ của nó vẫn nằm trong `data.services` (#121).
 */
export function resolveBinding(
  binding: ServiceBindingValue | null | undefined,
  data: ServiceBindingData | null | undefined,
  _ctx?: BindingResolveContext,
): ResolvedBinding {
  const d = data ?? EMPTY_BINDING_DATA;

  if (binding?.source === 'ServiceGroup') {
    const groups = [...d.groups].sort((a, b) => cmp(a.sortOrder, b.sortOrder) || cmp(a.id, b.id));
    return { source: 'ServiceGroup', groups: take(groups, binding.take) };
  }

  if (!binding) return { source: 'Service', services: [] };

  if (binding.serviceId !== undefined) {
    return { source: 'Service', services: d.services.filter((s) => s.id === binding.serviceId).slice(0, 1) };
  }

  let services = [...d.services];
  if (binding.groupId !== undefined && binding.groupId !== null) {
    services = services.filter((s) => s.groupId === binding.groupId);
  }
  const compare = binding.sort === 'PriceAsc' ? byPriceAsc : binding.sort === 'Newest' ? byNewest : bySortOrder;
  services.sort(compare);
  return { source: 'Service', services: take(services, binding.take) };
}

/** Khối rỗng: site công khai không render; editor hiện khung gợi ý. */
export function isResolvedEmpty(r: ResolvedBinding): boolean {
  return r.source === 'Service' ? r.services.length === 0 : r.groups.length === 0;
}

interface TreeNodeLike {
  type?: string;
  props?: Record<string, unknown>;
  children?: readonly TreeNodeLike[];
}

/** Loại khối có prop binding dịch vụ — nguồn duy nhất (loader `apps/web` cũng dùng, tránh danh sách thứ hai). */
export const SERVICE_BINDING_BLOCK_TYPES: ReadonlySet<string> = new Set(['ServiceGrid', 'ServiceHighlight']);

/** `ServiceHighlight` bắt buộc có `serviceId`; thiếu ⇒ khối rỗng (#121), không được rơi về "tất cả dịch vụ". */
const SINGLE_SERVICE_TYPES: ReadonlySet<string> = new Set(['ServiceHighlight']);

/**
 * Gom đúng item mà các khối dịch vụ của MỘT tree dùng (R14) — `resolveBinding` trên kết quả này
 * cho cùng đáp án như trên dữ liệu đầy đủ. Tree không có khối dịch vụ ⇒ dữ liệu rỗng.
 */
export function pruneBindingData(
  tree: TreeNodeLike | null | undefined,
  data: ServiceBindingData | null | undefined,
  ctx?: BindingResolveContext,
): ServiceBindingData {
  const services = new Set<string>();
  const groups = new Set<number>();

  const visit = (node: TreeNodeLike | null | undefined): void => {
    if (!node) return;
    if (node.type && SERVICE_BINDING_BLOCK_TYPES.has(node.type)) {
      const binding = node.props?.source as ServiceBindingValue | undefined;
      const incomplete = SINGLE_SERVICE_TYPES.has(node.type) && !binding?.serviceId;
      if (binding?.source && !incomplete) {
        const r = resolveBinding(binding, data, ctx);
        if (r.source === 'Service') r.services.forEach((s) => services.add(s.id));
        else r.groups.forEach((g) => groups.add(g.id));
      }
    }
    node.children?.forEach(visit);
  };
  visit(tree);

  const src = data ?? EMPTY_BINDING_DATA;
  return {
    groups: src.groups.filter((g) => groups.has(g.id)),
    services: src.services.filter((s) => services.has(s.id)),
  };
}
