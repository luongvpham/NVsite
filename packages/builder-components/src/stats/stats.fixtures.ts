import type { StatsProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const statsFixtures = {
  default: {
    heading: 'Những con số nói lên chất lượng',
    items: [
      { value: '10+', label: 'Năm kinh nghiệm' },
      { value: '20.000', label: 'Lượt khách' },
      { value: '4.9/5', label: 'Điểm đánh giá' },
      { value: '12', label: 'Chuyên viên' },
    ],
  },
  two: { heading: 'Con số', items: [{ value: '10+', label: 'Năm' }, { value: '98%', label: 'Khách quay lại' }] },
  six: {
    heading: 'Con số',
    items: [
      { value: '10+', label: 'Năm' },
      { value: '20.000', label: 'Lượt khách' },
      { value: '4.9', label: 'Đánh giá' },
      { value: '12', label: 'Chuyên viên' },
      { value: '3', label: 'Chi nhánh' },
      { value: '40+', label: 'Liệu trình' },
    ],
  },
  longText: {
    heading: 'Con số',
    items: [
      { value: '1.000.000.000đ', label: 'Giá trị quà tặng đã trao cho khách hàng thân thiết trong năm qua' },
      { value: '99,9%', label: 'Ngắn' },
    ],
  },
} satisfies Fixtures<StatsProps>;
