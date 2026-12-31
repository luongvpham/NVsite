import type { ImageTextProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

const BODY =
  '<p>Bắt đầu từ một phòng nhỏ năm 2014, Spa Thảo Mộc giữ nguyên cách làm: <strong>thảo dược tự chưng cất</strong>, ' +
  'chuyên viên được đào tạo bài bản và mỗi khách một phòng riêng.</p>' +
  '<ul><li>Hơn 20.000 lượt khách</li><li>12 chuyên viên có chứng chỉ</li><li>Nguyên liệu rõ nguồn gốc</li></ul>';

const CTA = { label: 'Xem câu chuyện của chúng tôi', target: { kind: 'external', url: 'https://vsite.vn' } } as const;

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. `withImage` giữ cho test VIEWPORT_DEBT. */
export const imageTextFixtures = {
  default: {
    heading: 'Mười năm chăm sóc bằng thảo mộc',
    body: BODY,
    image: { imageId: 'spa/imagetext-02', alt: 'Chuyên viên chăm sóc da cho khách' },
    imagePosition: 'left',
    cta: CTA,
  },
  withImage: {
    heading: 'Về chúng tôi',
    body: '<p>Spa nhỏ giữa phố, mười năm chăm sóc da bằng thảo mộc.</p>',
    image: { imageId: 'spa/imagetext-01', alt: 'Không gian spa' },
    imagePosition: 'right',
  },
  noImage: {
    heading: 'Mười năm chăm sóc bằng thảo mộc',
    body: BODY,
    imagePosition: 'left',
    cta: CTA,
  },
  longText: {
    heading:
      'Câu chuyện về một tiệm spa nhỏ bắt đầu từ công thức thảo dược gia truyền của bà ngoại ở miền quê',
    body: `${BODY}${BODY}`,
    image: { imageId: 'spa/imagetext-03', alt: '' },
    imagePosition: 'right',
    cta: { ...CTA, label: 'Đọc toàn bộ câu chuyện và gặp gỡ đội ngũ chuyên viên của chúng tôi' },
  },
} satisfies Fixtures<ImageTextProps>;
