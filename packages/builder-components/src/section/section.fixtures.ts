import type { SectionProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/**
 * Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. Lab tự thêm một khối con (Section luôn có con).
 * `primary` giữ ở `default` để thấy lỗi màu chữ trên nền đậm (changelog WEBSITE-010 "Chưa làm xong" #3).
 */
export const sectionFixtures = {
  default: { background: 'primary' },
  surface: { background: 'surface' },
  transparent: {},
} satisfies Fixtures<SectionProps>;
