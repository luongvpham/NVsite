/**
 * Hình dạng dữ liệu bind của dịch vụ (CATALOG-001, #119) — khớp `ServiceBindingDataDto` của `catalog.v1`,
 * viết lại dạng cấu trúc để package này không phụ thuộc `@vsite/api-sdk` (DTO sinh ra gán thẳng vào được).
 */
export interface BindingImageDerivative {
  id: string;
  preset: string;
  storageKey: string;
  width: number;
  height: number;
}

export interface BindingImage {
  assetId: string;
  altText: string | null;
  derivatives: readonly BindingImageDerivative[];
}

export type BindingServiceStatus = 'Draft' | 'Active' | 'Hidden';

export interface BindingService {
  id: string;
  groupId: number | null;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  priceFrom: number | null;
  priceTo: number | null;
  priceNote: string | null;
  durationMinutes: number | null;
  image: BindingImage | null;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  detailPage: { pageId: string } | null;
  status: BindingServiceStatus;
}

export interface BindingServiceGroup {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: BindingImage | null;
  sortOrder: number;
}

export interface ServiceBindingData {
  groups: readonly BindingServiceGroup[];
  services: readonly BindingService[];
}

export const EMPTY_BINDING_DATA: ServiceBindingData = { groups: [], services: [] };

/** Giá trị `binding` phẳng lưu trong tree (xem manifest `ServiceGrid`/`ServiceHighlight`). */
export interface ServiceBindingValue {
  source: 'Service' | 'ServiceGroup';
  groupId?: number | null;
  sort?: 'SortOrder' | 'PriceAsc' | 'Newest';
  take?: number;
  serviceId?: string;
}

export interface BindingResolveContext {
  shopId: string;
  locale: string;
}
