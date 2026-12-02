/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import type { BindingServiceDtoImage } from './bindingServiceDtoImage';
import type { BindingServiceDtoDetailPage } from './bindingServiceDtoDetailPage';
import type { ServiceStatus } from './serviceStatus';

export interface BindingServiceDto {
  id: string;
  /** @nullable */
  groupId: number | null;
  name: string;
  slug: string;
  /** @nullable */
  shortDescription: string | null;
  /** @nullable */
  description: string | null;
  /** @nullable */
  priceFrom: number | null;
  /** @nullable */
  priceTo: number | null;
  /** @nullable */
  priceNote: string | null;
  /** @nullable */
  durationMinutes: number | null;
  /** @nullable */
  image: BindingServiceDtoImage;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  /** @nullable */
  detailPage: BindingServiceDtoDetailPage;
  status: ServiceStatus;
}
