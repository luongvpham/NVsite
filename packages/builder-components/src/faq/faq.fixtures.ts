import type { FaqProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const faqFixtures = {
  default: {
    heading: 'Câu hỏi thường gặp',
    intro: 'Chưa thấy câu trả lời? Gọi <strong>0900 000 000</strong> để được tư vấn.',
    items: [
      {
        question: 'Tôi có cần đặt lịch trước không?',
        answer: '<p>Nên đặt trước ít nhất <strong>2 giờ</strong> để giữ phòng. Khách đến trực tiếp vẫn được phục vụ nếu còn chỗ.</p>',
      },
      {
        question: 'Liệu trình massage kéo dài bao lâu?',
        answer: '<p>Có ba gói:</p><ul><li>60 phút — thư giãn cơ bản</li><li>90 phút — kèm đá nóng</li><li>120 phút — trọn gói thảo mộc</li></ul>',
      },
      {
        question: 'Spa có chỗ đỗ xe không?',
        answer: '<p>Có, bãi đỗ xe máy và ô tô miễn phí ngay trước cửa.</p>',
      },
      {
        question: 'Tôi có thể huỷ lịch không?',
        answer: '<p>Huỷ miễn phí trước 4 giờ. Xem <a href="https://vsite.vn">chính sách huỷ lịch</a>.</p>',
      },
    ],
  },
  one: {
    heading: 'Câu hỏi thường gặp',
    items: [{ question: 'Spa mở cửa mấy giờ?', answer: '<p>9:00 – 21:00 mỗi ngày, kể cả ngày lễ.</p>' }],
  },
  longText: {
    heading: 'Những câu hỏi khách hàng thường đặt ra trước khi đặt lịch liệu trình chăm sóc da chuyên sâu lần đầu tiên',
    items: [
      {
        question:
          'Da tôi nhạy cảm, đang dùng thuốc trị mụn theo đơn bác sĩ da liễu thì có thể làm liệu trình chăm sóc da chuyên sâu mười hai bước được không?',
        answer:
          '<p>Chuyên viên sẽ hỏi kỹ tiền sử và xem đơn thuốc trước khi làm. Với da đang điều trị, chúng tôi chỉ làm các bước làm sạch và cấp ẩm nhẹ, bỏ qua tẩy tế bào chết và các hoạt chất mạnh, đồng thời khuyên bạn hỏi lại bác sĩ đang điều trị.</p>',
      },
      { question: 'Ngắn?', answer: '<p>Ngắn.</p>' },
    ],
  },
} satisfies Fixtures<FaqProps>;
