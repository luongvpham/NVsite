/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import type { BindingServiceGroupDtoImage } from './bindingServiceGroupDtoImage';

export interface BindingServiceGroupDto {
  id: number;
  name: string;
  slug: string;
  /** @nullable */
  description: string | null;
  /** @nullable */
  image: BindingServiceGroupDtoImage;
  sortOrder: number;
}
