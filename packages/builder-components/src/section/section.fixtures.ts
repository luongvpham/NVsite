import type { SectionProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const sectionFixtures = {
  default: { background: 'primary' },
} satisfies Fixtures<SectionProps>;
