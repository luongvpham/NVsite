import type { FeatureGridProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

type Item = NonNullable<FeatureGridProps['items']>[number];

const item = (title: string, icon: string, description?: string): Item => ({
  title,
  icon,
  image: { imageId: `sample-card-${icon}`, alt: '' },
  ...(description ? { description } : {}),
});

const MANY: Item[] = [
  item('Sạch sẽ', 'Sparkles', 'Dụng cụ tiệt trùng sau mỗi lượt.'),
  item('Thảo mộc', 'Leaf', 'Tinh dầu và thảo dược thiên nhiên.'),
  item('Đúng giờ', 'Clock', 'Không phải chờ, đặt lịch trước.'),
  item('Chuyên viên', 'Award', 'Hơn 10 năm kinh nghiệm.'),
  item('Riêng tư', 'ShieldCheck', 'Phòng riêng cho từng khách.'),
  item('Đỗ xe', 'Car', 'Chỗ đỗ xe miễn phí.'),
  item('Wifi', 'Wifi', 'Wifi tốc độ cao.'),
  item('Quà tặng', 'Gift', 'Quà nhỏ cho khách thân thiết.'),
];

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. Ca biên theo data-needs §3 (A10). */
export const featureGridFixtures = {
  default: {
    heading: 'Vì sao khách chọn Spa Thảo Mộc',
    intro: 'Ba điều khách quay lại <strong>nhiều nhất</strong> sau mỗi liệu trình.',
    columns: '3',
    items: MANY.slice(0, 3).map((it) => ({ ...it, link: { kind: 'external', url: 'https://vsite.vn' } })),
  },
  longText: {
    heading:
      'Vì sao hàng nghìn khách hàng đã tin tưởng và quay lại với chúng tôi suốt hơn mười năm qua mà không cần quảng cáo',
    intro:
      'Mỗi điểm dưới đây là điều khách hàng nhắc đến nhiều nhất trong các lời nhận xét, được tổng hợp lại từ hơn hai nghìn phiếu khảo sát sau liệu trình.',
    items: [
      item(
        'Quy trình vệ sinh nghiêm ngặt theo tiêu chuẩn y tế cho mọi dụng cụ',
        'ShieldCheck',
        'Toàn bộ dụng cụ được tiệt trùng bằng hơi nước áp suất cao sau mỗi lượt, khăn dùng một lần, phòng được khử khuẩn mỗi ngày trước giờ mở cửa.',
      ),
      item('Thảo mộc', 'Leaf', 'Ngắn.'),
      item(
        'Đội ngũ chuyên viên được đào tạo bài bản và cập nhật kỹ thuật mới hằng năm',
        'Award',
        'Mỗi chuyên viên có chứng chỉ hành nghề và tham gia ít nhất hai khoá đào tạo nâng cao mỗi năm.',
      ),
    ],
  },
  noSpaces: {
    heading: 'VìSaoChọnSpaThảoMộcChămSócDaChuyênSâuQuyTrìnhMườiHaiBướcThiếtKếRiêng',
    items: [
      item('https://spa-thao-moc.vsite.vn/dich-vu/cham-soc-da-chuyen-sau-quy-trinh', 'Sparkles'),
      item('Thảo mộc', 'Leaf', 'Mã-ưu-đãi:THAOMOC2026GIAMGIAMUOILAMPHANTRAMCHOKHACHHANGMOI'),
      item('Đúng giờ', 'Clock'),
    ],
  },
  diacritics: {
    heading: 'Ở ĐÂY ẶM ỶÊU — DẤU CHỒNG Ở Ặ Ỷ',
    intro: 'Tiêu đề chữ hoa có dấu chồng: không được cắt mất dấu.',
    items: [item('ỞẶỶ Ở ĐÂY', 'Sparkles', 'Ở Ặ Ỷ ẳ ỵ'), item('ẶN Ở Ỷ', 'Leaf'), item('ỶÊU ỞẶ', 'Heart')],
  },
  noImage: {
    heading: 'Không có ảnh',
    intro: 'FeatureGrid02 thiếu ảnh ⇒ thẻ chỉ có chữ.',
    items: [
      { title: 'Sạch sẽ', icon: 'Sparkles', description: 'Không ảnh.' },
      { title: 'Thảo mộc', icon: 'Leaf' },
      { title: 'Đúng giờ', icon: 'Clock' },
    ],
  },
  empty: { heading: 'Không có item', items: [] },
  one: { heading: 'Một điểm nổi bật', items: MANY.slice(0, 1) },
  many: { heading: 'Tiện ích', intro: 'Tám tiện ích, 4 cột.', columns: '4', items: MANY },
} satisfies Fixtures<FeatureGridProps>;
