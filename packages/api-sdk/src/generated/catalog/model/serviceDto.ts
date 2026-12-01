/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import type { ServiceDtoImage } from './serviceDtoImage';
import type { ServiceStatus } from './serviceStatus';

export interface ServiceDto {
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
  image: ServiceDtoImage;
  /** @nullable */
  detailPageId: string | null;
  status: ServiceStatus;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  /** @nullable */
  updatedAt: string | null;
}
