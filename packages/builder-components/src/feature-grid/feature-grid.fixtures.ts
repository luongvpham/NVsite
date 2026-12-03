import type { FeatureGridProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const featureGridFixtures = {
  default: { heading: 'Vì sao chọn', items: [{ icon: 'Sparkles', title: 'Sạch sẽ' }] },
} satisfies Fixtures<FeatureGridProps>;
