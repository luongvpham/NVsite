import type { TestimonialsProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

type Item = NonNullable<TestimonialsProps['items']>[number];

const QUOTES: Item[] = [
  {
    quote: 'Không gian yên tĩnh, chuyên viên nhẹ tay. Sau 90 phút tôi ngủ ngon hẳn cả tuần.',
    name: 'Chị Lan',
    role: 'Khách quen 3 năm',
    avatar: { imageId: 'template/icon/420', alt: '' },
  },
  {
    quote: 'Da mặt sáng và mịn hơn rõ sau liệu trình đầu tiên. Giá hợp lý so với chất lượng.',
    name: 'Anh Minh',
    role: 'Nhân viên văn phòng',
    avatar: { imageId: 'template/icon/422', alt: '' },
  },
  {
    quote: 'Đặt lịch online nhanh, đến là được phục vụ ngay, không phải chờ.',
    name: 'Chị Hoa',
    role: 'Khách mới',
  },
];

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. Một item không avatar để thấy cách hiện thay thế. */
export const testimonialsFixtures = {
  default: { heading: 'Khách hàng nói gì về chúng tôi', items: QUOTES },
  one: { heading: 'Khách hàng nói gì', items: QUOTES.slice(0, 1) },
  many: {
    heading: 'Khách hàng nói gì',
    items: [...QUOTES, ...QUOTES.map((q) => ({ ...q, name: `${q.name ?? ''} (2)` }))],
  },
  longText: {
    heading: 'Khách hàng nói gì',
    items: [
      {
        quote:
          'Tôi đã thử rất nhiều spa trong thành phố nhưng đây là nơi duy nhất mà tôi cảm thấy thật sự được lắng nghe. Chuyên viên hỏi kỹ về tình trạng sức khoẻ, điều chỉnh lực tay theo từng vùng và còn gửi lời khuyên chăm sóc sau buổi trị liệu qua tin nhắn.',
        name: 'Chị Nguyễn Thị Phương Thảo',
        role: 'Giáo viên, khách hàng thân thiết từ ngày khai trương',
        avatar: { imageId: 'template/icon/420', alt: '' },
      },
      QUOTES[1] as Item,
    ],
  },
} satisfies Fixtures<TestimonialsProps>;
