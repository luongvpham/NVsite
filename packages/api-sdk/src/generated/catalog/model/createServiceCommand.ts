/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import type { ServiceStatus } from './serviceStatus';

export interface CreateServiceCommand {
  name: string;
  status: ServiceStatus;
  /** @nullable */
  slug?: string | null;
  /** @nullable */
  groupId?: number | null;
  /** @nullable */
  shortDescription?: string | null;
  /** @nullable */
  description?: string | null;
  /** @nullable */
  priceFrom?: number | null;
  /** @nullable */
  priceTo?: number | null;
  /** @nullable */
  priceNote?: string | null;
  /** @nullable */
  durationMinutes?: number | null;
  /** @nullable */
  imageAssetId?: string | null;
  /** @nullable */
  detailPageId?: string | null;
  isFeatured?: boolean;
}
