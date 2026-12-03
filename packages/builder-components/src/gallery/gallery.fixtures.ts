import type { GalleryProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const galleryFixtures = {
  default: { heading: 'Ảnh', items: [{ caption: 'Một' }, { caption: 'Hai' }] },
} satisfies Fixtures<GalleryProps>;
