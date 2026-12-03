import type { StepsProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const stepsFixtures = {
  default: { heading: 'Quy trình', items: [{ title: 'Tư vấn' }, { title: 'Thực hiện' }] },
} satisfies Fixtures<StepsProps>;
