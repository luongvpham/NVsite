import type { ImageTextProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const imageTextFixtures = {
  default: { heading: 'Về chúng tôi', imagePosition: 'left' },
} satisfies Fixtures<ImageTextProps>;
