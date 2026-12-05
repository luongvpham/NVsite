import type { StepsProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const stepsFixtures = {
  default: {
    heading: 'Liệu trình diễn ra thế nào',
    intro: 'Bốn bước, khoảng <strong>90 phút</strong> từ lúc bạn đến.',
    items: [
      { title: 'Tư vấn', description: 'Chuyên viên hỏi về tình trạng da và mong muốn của bạn.' },
      { title: 'Xông thảo mộc', description: 'Mở lỗ chân lông bằng hơi lá xông tự nhiên.' },
      { title: 'Trị liệu', description: 'Massage và đắp mặt nạ theo liệu trình đã chọn.' },
      { title: 'Thư giãn', description: 'Trà gừng mật ong và lời khuyên chăm sóc tại nhà.' },
    ],
  },
  three: {
    heading: 'Đặt lịch trong 3 bước',
    items: [
      { title: 'Chọn dịch vụ', description: 'Xem bảng giá và chọn liệu trình.' },
      { title: 'Chọn giờ', description: 'Giờ trống hiện ngay.' },
      { title: 'Xác nhận', description: 'Lễ tân gọi lại trong 15 phút.' },
    ],
  },
  longText: {
    heading: 'Quy trình chăm sóc da chuyên sâu mười hai bước được thiết kế riêng cho từng loại da',
    items: [
      {
        title: 'Phân tích da bằng máy soi chuyên dụng và tư vấn liệu trình phù hợp',
        description:
          'Chuyên viên dùng máy soi da để đánh giá độ ẩm, độ dầu, sắc tố và tình trạng lỗ chân lông trước khi đề xuất liệu trình.',
      },
      { title: 'Ngắn', description: 'Ngắn.' },
      { title: 'Làm sạch', description: 'Làm sạch sâu hai lần.' },
    ],
  },
} satisfies Fixtures<StepsProps>;
