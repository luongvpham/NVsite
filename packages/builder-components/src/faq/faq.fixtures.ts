import type { FaqProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const faqFixtures = {
  default: { heading: 'Hỏi đáp', items: [{ question: 'Có cần đặt trước?' }] },
} satisfies Fixtures<FaqProps>;
