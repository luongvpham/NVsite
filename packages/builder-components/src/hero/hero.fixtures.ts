import type { HeroProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

const CTA = { label: 'Đặt lịch', target: { kind: 'external', url: 'https://vsite.vn' } } as const;
const CTA2 = { label: 'Xem bảng giá', target: { kind: 'external', url: 'https://vsite.vn' } } as const;

/**
 * Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. Ca biên theo data-needs §3 (A10).
 * `sample-light` (chỉ ở hai ca `lightImage*`) cố ý là ảnh giữ chỗ SÁNG: ca xấu nhất để đo tương phản chữ trắng (R8).
 */
export const heroFixtures = {
  default: {
    eyebrow: 'Spa thảo mộc · Quận 1',
    title: 'Thư giãn trọn vẹn với liệu trình thảo mộc',
    subtitle: 'Massage, chăm sóc da và gội đầu dưỡng sinh — <strong>giảm 20%</strong> cho khách đặt lịch lần đầu.',
    image: { imageId: 'spa/hero-01-dark', alt: 'Chuyên viên massage trong phòng trị liệu ánh nến' },
    overlayOpacity: 35,
    align: 'left',
    cta: CTA,
    cta2: CTA2,
  },
  centered: {
    eyebrow: 'Khai trương',
    title: 'Thư giãn trọn vẹn giữa lòng thành phố',
    subtitle: 'Liệu trình <strong>60 phút</strong> với tinh dầu thiên nhiên.',
    image: { imageId: 'template/background-full/19690', alt: '' },
    align: 'center',
    cta: CTA,
  },
  longText: {
    eyebrow: 'Ưu đãi đặc biệt dành cho khách hàng thân thiết trong tháng này',
    title:
      'Chăm sóc da chuyên sâu với quy trình mười hai bước được thiết kế riêng cho từng loại da, kết hợp liệu pháp thảo mộc truyền thống',
    subtitle:
      'Đội ngũ chuyên viên hơn mười năm kinh nghiệm, không gian yên tĩnh, sản phẩm có nguồn gốc rõ ràng. Đặt lịch trước để được tư vấn miễn phí và nhận quà tặng kèm theo mỗi liệu trình.',
    image: { imageId: 'spa/hero-03-split', alt: '' },
    cta: { ...CTA, label: 'Đặt lịch tư vấn miễn phí ngay hôm nay' },
    cta2: { ...CTA2, label: 'Xem toàn bộ bảng giá dịch vụ' },
  },
  noSpaces: {
    title: 'SpaThảoMộcChămSócDaChuyênSâuQuyTrìnhMườiHaiBướcThiếtKếRiêngChoTừngLoạiDa',
    subtitle: 'https://spa-thao-moc.vsite.vn/dich-vu/cham-soc-da-chuyen-sau-quy-trinh-muoi-hai-buoc',
    image: { imageId: 'template/background-full/5436674', alt: '' },
    cta: CTA,
  },
  diacritics: {
    eyebrow: 'Ở ĐÂY CÓ ƯU ĐÃI',
    title: 'ỞẶỶ — Ở ĐẶT LỊCH SỚM, ẶM ỶÊU THƯƠNG',
    subtitle: 'Dấu chồng: Ở Ặ Ỷ ở ẳ ỵ — không được cắt mất dấu trên/dưới.',
    image: { imageId: 'template/background-full/5125962', alt: '' },
    cta: CTA,
  },
  noImage: {
    eyebrow: 'Spa thảo mộc',
    title: 'Chưa có ảnh nền',
    subtitle: 'Hero01 vẫn phải đọc được chữ trên lớp phủ tối.',
    cta: CTA,
    cta2: CTA2,
  },
  lightImage: {
    eyebrow: 'Ảnh sáng',
    title: 'Chữ trắng trên ảnh rất sáng',
    subtitle: 'Lớp phủ 0% — chỉ còn gradient dưới chữ (R8).',
    image: { imageId: 'sample-light', alt: '' },
    overlayOpacity: 0,
    cta: CTA,
  },
  lightImage35: {
    eyebrow: 'Ảnh sáng',
    title: 'Chữ trắng trên ảnh rất sáng',
    subtitle: 'Lớp phủ 35% (mặc định) + gradient dưới chữ (R8).',
    image: { imageId: 'sample-light', alt: '' },
    overlayOpacity: 35,
    cta: CTA,
  },
} satisfies Fixtures<HeroProps>;
