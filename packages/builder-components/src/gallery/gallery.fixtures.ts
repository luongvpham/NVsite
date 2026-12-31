import type { GalleryProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

type Item = NonNullable<GalleryProps['items']>[number];

const photo = (slot: string, caption: string): Item => ({
  image: { imageId: `spa/${slot}`, alt: caption },
  caption,
});

const PHOTOS: Item[] = [
  photo('gallery-01', 'Sảnh chờ'),
  photo('gallery-02', 'Quầy lễ tân'),
  photo('gallery-03', 'Phòng trị liệu'),
  photo('gallery-04', 'Kệ tinh dầu và mỹ phẩm'),
  photo('gallery-05', 'Chăm sóc da mặt'),
  photo('gallery-06', 'Mặt tiền'),
  photo('item-03', 'Khu gội đầu dưỡng sinh'),
  photo('item-06', 'Muối tắm hoa hồng'),
];

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const galleryFixtures = {
  default: { heading: 'Không gian spa', columns: 3, items: PHOTOS.slice(0, 6) },
  many: { heading: 'Không gian spa', columns: 4, items: PHOTOS },
  two: { heading: 'Không gian spa', columns: 2, items: PHOTOS.slice(0, 2) },
  noCaption: {
    heading: 'Không gian spa',
    columns: 3,
    items: PHOTOS.slice(0, 3).map(({ image }) => ({ image })),
  },
  missingImage: {
    heading: 'Thiếu ảnh ở vài ô',
    columns: 3,
    items: [PHOTOS[0], { caption: 'Ô chưa có ảnh' }, PHOTOS[2]] as Item[],
  },
  longText: {
    heading: 'Hình ảnh thực tế tại cơ sở chính của chúng tôi ở trung tâm thành phố, chụp vào buổi sáng ngày thường',
    columns: 3,
    items: [
      photo('gallery-03', 'Phòng trị liệu dành cho khách muốn thư giãn trọn buổi chiều cuối tuần với không gian riêng tư hoàn toàn'),
      ...PHOTOS.slice(3, 5),
    ],
  },
} satisfies Fixtures<GalleryProps>;
