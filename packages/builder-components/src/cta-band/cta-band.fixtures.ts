import type { CtaBandProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const ctaBandFixtures = {
  default: { heading: 'Đặt lịch ngay', cta: { label: 'Đặt lịch' } },
} satisfies Fixtures<CtaBandProps>;
