import type { CtaBandProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

const BOOK = { label: 'Đặt lịch ngay', target: { kind: 'external', url: 'https://vsite.vn' } } as const;
const CALL = { label: 'Gọi 0900 000 000', target: { kind: 'external', url: 'https://vsite.vn' } } as const;

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. `default` lấp mọi thành phần của cả 2 variant. */
export const ctaBandFixtures = {
  default: {
    heading: 'Sẵn sàng thư giãn cuối tuần này?',
    text: 'Đặt lịch trước <strong>24 giờ</strong> để giữ phòng riêng và nhận trà thảo mộc miễn phí.',
    image: { imageId: 'spa/cta-01-dark', alt: 'Khăn, nến và hoa trên bàn trị liệu' },
    cta: BOOK,
    cta2: CALL,
  },
  oneButton: {
    heading: 'Đặt lịch chỉ mất 1 phút',
    text: 'Chọn giờ phù hợp, chúng tôi gọi lại xác nhận.',
    cta: BOOK,
  },
  longText: {
    heading:
      'Ưu đãi khai trương: giảm ba mươi phần trăm toàn bộ liệu trình chăm sóc da và massage thảo mộc trong suốt tháng này',
    text: 'Áp dụng cho khách đặt lịch trực tuyến, không áp dụng đồng thời với chương trình khác. Số suất có hạn mỗi ngày, ưu tiên khách đặt sớm và khách thân thiết đã có thẻ thành viên.',
    image: { imageId: 'template/background-full/17396', alt: '' },
    cta: { ...BOOK, label: 'Đặt lịch nhận ưu đãi khai trương ngay hôm nay' },
    cta2: CALL,
  },
  noImage: {
    heading: 'Sẵn sàng thư giãn cuối tuần này?',
    text: 'CtaBand02 thiếu ảnh vẫn phải gọn gàng.',
    cta: BOOK,
    cta2: CALL,
  },
} satisfies Fixtures<CtaBandProps>;
