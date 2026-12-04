import type { GalleryProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

type Item = NonNullable<GalleryProps['items']>[number];

const photo = (n: number, caption: string): Item => ({
  image: { imageId: `sample-gallery-${String(n)}`, alt: caption },
  caption,
});

const PHOTOS: Item[] = [
  photo(1, 'Phòng trị liệu đôi'),
  photo(2, 'Khu gội đầu dưỡng sinh'),
  photo(3, 'Tinh dầu tự chưng cất'),
  photo(4, 'Quầy lễ tân'),
  photo(5, 'Phòng xông hơi thảo mộc'),
  photo(6, 'Góc trà sau liệu trình'),
  photo(7, 'Sân vườn'),
  photo(8, 'Phòng chăm sóc da'),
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
      photo(1, 'Phòng trị liệu đôi dành cho các cặp đôi muốn thư giãn cùng nhau với không gian riêng tư hoàn toàn'),
      ...PHOTOS.slice(1, 3),
    ],
  },
} satisfies Fixtures<GalleryProps>;
