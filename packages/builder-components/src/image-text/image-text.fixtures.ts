import type { ImageTextProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const imageTextFixtures = {
  default: { heading: 'Về chúng tôi', imagePosition: 'left' },
  withImage: {
    heading: 'Về chúng tôi',
    body: '<p>Spa nhỏ giữa phố, mười năm chăm sóc da bằng thảo mộc.</p>',
    image: { imageId: 'sample-about', alt: 'Không gian spa' },
    imagePosition: 'right',
  },
} satisfies Fixtures<ImageTextProps>;
