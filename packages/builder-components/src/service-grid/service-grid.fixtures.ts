import type { ServiceGridProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const serviceGridFixtures = {
  default: { heading: 'Dịch vụ', showPrice: true, source: { source: 'Service' } },
} satisfies Fixtures<ServiceGridProps>;
