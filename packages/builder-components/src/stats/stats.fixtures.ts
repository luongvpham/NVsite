import type { StatsProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const statsFixtures = {
  default: { heading: 'Con số', items: [{ value: '10+', label: 'Năm kinh nghiệm' }] },
} satisfies Fixtures<StatsProps>;
