/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import type { MediaReferenceKind } from './mediaReferenceKind';

export interface MediaReferenceDto {
  kind: MediaReferenceKind;
  /** @nullable */
  pageId?: string | null;
  /** @nullable */
  pageTitle?: string | null;
  /** @nullable */
  isCurrent?: boolean | null;
  /** @nullable */
  serviceId?: string | null;
  /** @nullable */
  serviceGroupId?: number | null;
  /** @nullable */
  name?: string | null;
}
