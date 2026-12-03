import type { TestimonialsProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const testimonialsFixtures = {
  default: { heading: 'Khách nói gì', items: [{ quote: 'Rất hài lòng', name: 'Lan' }] },
} satisfies Fixtures<TestimonialsProps>;
