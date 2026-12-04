import type { RichTextProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

const POLICY =
  '<h2>Chính sách đặt lịch</h2>' +
  '<p>Để mỗi khách có trải nghiệm trọn vẹn, chúng tôi làm việc <strong>theo lịch hẹn</strong>. Khách đến sớm 10 phút ' +
  'để được mời trà và tư vấn trước liệu trình.</p>' +
  '<h3>Huỷ và đổi lịch</h3>' +
  '<ul><li>Huỷ miễn phí trước 4 giờ.</li><li>Đổi lịch tối đa 2 lần cho mỗi lượt đặt.</li></ul>' +
  '<h3>Thanh toán</h3>' +
  '<ol><li>Tiền mặt hoặc chuyển khoản.</li><li>Thẻ thành viên được trừ trực tiếp.</li></ol>' +
  '<blockquote>Mọi thắc mắc, vui lòng <a href="https://vsite.vn">liên hệ lễ tân</a>.</blockquote>';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. Đủ thẻ của profile `basic`. */
export const richTextFixtures = {
  default: { content: POLICY, align: 'left' },
  justify: { content: POLICY, align: 'justify' },
  short: { content: '<p>Mở cửa 9:00 – 21:00 mỗi ngày.</p>' },
} satisfies Fixtures<RichTextProps>;
