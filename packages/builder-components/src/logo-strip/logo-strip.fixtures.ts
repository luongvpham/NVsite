import type { LogoStripProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

type Item = NonNullable<LogoStripProps['items']>[number];

const logo = (imageId: string, name: string): Item => ({
  image: { imageId, alt: name },
  name,
  link: { kind: 'external', url: 'https://vsite.vn' },
});

/** Tên và logo chữ do vsite tự đặt; huy hiệu lấy từ apps/image_template (nhóm "Giải thưởng và chất lượng"). */
const LOGOS: Item[] = [
  logo('logo/moc-an', 'Mộc An'),
  logo('template/icon/475', 'Huy hiệu chất lượng'),
  logo('logo/nang-som', 'Nắng Sớm'),
  logo('logo/bep-nha-may', 'Bếp Nhà Mây'),
  logo('template/icon/477', 'Cúp vàng'),
  logo('logo/tra-doi-gio', 'Trà Đồi Gió'),
  logo('logo/gom-tia', 'Gốm Tía'),
  logo('template/icon/483', 'Huy chương'),
  logo('logo/suoi-da', 'Suối Đá'),
  logo('logo/vai-uom', 'Vải Ươm'),
  logo('template/icon/488', 'Chứng nhận'),
  logo('logo/la-sen', 'Lá Sen'),
];
/** Banner 3:1 tự dựng từ nền trong apps/image_template, chữ do vsite tự viết. */
const BANNERS: Item[] = [
  logo('banner/khai-truong', 'Khai trương chi nhánh mới'),
  logo('banner/uu-dai-thang', 'Ưu đãi tháng này'),
  logo('banner/the-thanh-vien', 'Thẻ thành viên'),
  logo('banner/dat-lich', 'Đặt lịch trước'),
];
const repeat = (n: number): Item[] => Array.from({ length: n }, (_, i) => LOGOS[i % LOGOS.length] as Item);

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const logoStripFixtures = {
  default: {
    heading: 'Thương hiệu đồng hành',
    intro: 'Những nhãn hàng chúng tôi <strong>chọn dùng</strong> mỗi ngày.',
    imageSize: 'logo',
    rows: '2',
    autoplay: false,
    items: repeat(16),
  },
  oneRow: { heading: 'Thương hiệu đồng hành', items: LOGOS },
  autoplay: { heading: 'Tự trượt', rows: '1', autoplay: true, items: LOGOS },
  few: { heading: 'Đối tác', items: LOGOS.slice(0, 3) },
  single: { heading: 'Đối tác', rows: '2', autoplay: true, items: LOGOS.slice(0, 1) },
  noImage: {
    heading: 'Vài logo chưa có ảnh',
    items: [LOGOS[0], { name: 'Tiệm Vải Ươm' }, { link: { kind: 'external', url: 'https://vsite.vn' } }, LOGOS[2]] as Item[],
  },
  longText: {
    heading: 'Hơn một trăm thương hiệu trong nước và quốc tế đã đồng hành cùng chúng tôi suốt mười năm qua ở mọi chi nhánh',
    intro: 'Danh sách được cập nhật mỗi quý; bấm vào từng logo để xem các dịch vụ và sản phẩm đang dùng nhãn hàng đó tại cửa hàng.',
    items: [
      { name: 'Hợp tác xã trồng và chế biến dược liệu sạch vùng núi phía Bắc Ở Ặ Ỷ' },
      { name: 'https://hop-tac-xa-duoc-lieu-sach-vung-nui-phia-bac.vsite.vn/gioi-thieu' },
      ...LOGOS,
    ],
  },
  many: { heading: 'Bốn mươi thương hiệu', rows: '2', items: repeat(40) },
  large: { heading: 'Ưu đãi đang diễn ra', imageSize: 'large', items: BANNERS },
  largeTwoRows: { heading: 'Ưu đãi đang diễn ra', imageSize: 'large', rows: '2', items: [...BANNERS, ...BANNERS.slice(0, 3)] },
  largeSingle: { imageSize: 'large', items: BANNERS.slice(0, 1) },
  largeNoImage: {
    heading: 'Banner chưa có ảnh',
    imageSize: 'large',
    items: [{ name: 'Tuần lễ vàng Ở Ặ Ỷ' }, {}, BANNERS[1]] as Item[],
  },
  empty: { heading: 'Không có logo', items: [] },
} satisfies Fixtures<LogoStripProps>;
