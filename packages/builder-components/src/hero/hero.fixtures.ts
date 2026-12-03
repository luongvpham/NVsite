import type { HeroProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const heroFixtures = {
  default: {
    title: 'Chào',
    subtitle: 'Phụ',
    cta: { label: 'Đặt lịch', target: { kind: 'external', url: 'https://vsite.vn' } },
  },
} satisfies Fixtures<HeroProps>;
