/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import type { ServiceGroupDtoImage } from './serviceGroupDtoImage';

export interface ServiceGroupDto {
  id: number;
  name: string;
  slug: string;
  /** @nullable */
  description: string | null;
  /** @nullable */
  image: ServiceGroupDtoImage;
  sortOrder: number;
  isVisible: boolean;
  serviceCount: number;
  createdAt: string;
  /** @nullable */
  updatedAt: string | null;
}
