import type { FeatureGridProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

type Item = NonNullable<FeatureGridProps['items']>[number];

/** `icon` (lucide) cho FeatureGrid01; `imageId` (ảnh thật `spa/…` hoặc hình minh hoạ `template/icon/…`) cho 02/03. */
const item = (title: string, icon: string, imageId: string, description?: string): Item => ({
  title,
  icon,
  image: { imageId, alt: '' },
  ...(description ? { description } : {}),
});

const PHOTO = {
  tools: 'spa/feature-01',
  oils: 'spa/feature-02',
  consult: 'spa/feature-03',
  room: 'spa/feature-04',
} as const;

const REASONS: Item[] = [
  item('Sạch sẽ', 'Sparkles', PHOTO.tools, 'Dụng cụ tiệt trùng sau mỗi lượt.'),
  item('Thảo mộc', 'Leaf', PHOTO.oils, 'Tinh dầu và thảo dược thiên nhiên.'),
  item('Tận tâm', 'Heart', PHOTO.consult, 'Tư vấn kỹ trước mỗi liệu trình.'),
];

/** Tám hình cùng bộ "Đồ vật tông cổ điển" của apps/image_template. */
const MANY: Item[] = [
  item('An toàn', 'ShieldCheck', 'template/icon/347', 'Dụng cụ tiệt trùng sau mỗi lượt.'),
  item('Đúng giờ', 'Clock', 'template/icon/339', 'Không phải chờ, đặt lịch trước.'),
  item('Tay nghề cao', 'Award', 'template/icon/355', 'Hơn 10 năm kinh nghiệm.'),
  item('Riêng tư', 'BadgeCheck', 'template/icon/350', 'Phòng riêng cho từng khách.'),
  item('Wifi', 'Wifi', 'template/icon/363', 'Wifi tốc độ cao.'),
  item('Dễ tìm', 'MapPin', 'template/icon/353', 'Ngay mặt tiền, có chỗ đỗ xe.'),
  item('Thân thiện môi trường', 'Leaf', 'template/icon/393', 'Hạn chế đồ nhựa dùng một lần.'),
  item('Đặt qua điện thoại', 'Phone', 'template/icon/307', 'Chọn giờ trống chỉ mất 1 phút.'),
];

/** Cùng bộ "Nghề nghiệp, nền tròn" của apps/image_template. */
const TEAM: Item[] = [
  item('Bác sĩ', 'Stethoscope', 'template/icon/441_1', 'Khám và tư vấn phác đồ.'),
  item('Bác sĩ thủ thuật', 'Syringe', 'template/icon/441_26', 'Thực hiện thủ thuật tại phòng khám.'),
  item('Điều dưỡng', 'HeartPulse', 'template/icon/441_27', 'Theo dõi và chăm sóc sau điều trị.'),
  item('Tư vấn viên', 'MessageCircle', 'template/icon/441_24', 'Nhận lịch hẹn, giải đáp thắc mắc.'),
];

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. Ca biên theo data-needs §3 (A10). */
export const featureGridFixtures = {
  default: {
    heading: 'Vì sao khách chọn Spa Thảo Mộc',
    intro: 'Ba điều khách quay lại <strong>nhiều nhất</strong> sau mỗi liệu trình.',
    columns: '3',
    items: REASONS.map((it) => ({ ...it, link: { kind: 'external', url: 'https://vsite.vn' } })),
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
        PHOTO.tools,
        'Toàn bộ dụng cụ được tiệt trùng bằng hơi nước áp suất cao sau mỗi lượt, khăn dùng một lần, phòng được khử khuẩn mỗi ngày trước giờ mở cửa.',
      ),
      item('Thảo mộc', 'Leaf', PHOTO.oils, 'Ngắn.'),
      item(
        'Đội ngũ chuyên viên được đào tạo bài bản và cập nhật kỹ thuật mới hằng năm',
        'Award',
        PHOTO.consult,
        'Mỗi chuyên viên có chứng chỉ hành nghề và tham gia ít nhất hai khoá đào tạo nâng cao mỗi năm.',
      ),
    ],
  },
  noSpaces: {
    heading: 'VìSaoChọnSpaThảoMộcChămSócDaChuyênSâuQuyTrìnhMườiHaiBướcThiếtKếRiêng',
    items: [
      item('https://spa-thao-moc.vsite.vn/dich-vu/cham-soc-da-chuyen-sau-quy-trinh', 'Sparkles', PHOTO.tools),
      item('Thảo mộc', 'Leaf', PHOTO.oils, 'Mã-ưu-đãi:THAOMOC2026GIAMGIAMUOILAMPHANTRAMCHOKHACHHANGMOI'),
      item('Đúng giờ', 'Clock', PHOTO.room),
    ],
  },
  diacritics: {
    heading: 'Ở ĐÂY ẶM ỶÊU — DẤU CHỒNG Ở Ặ Ỷ',
    intro: 'Tiêu đề chữ hoa có dấu chồng: không được cắt mất dấu.',
    items: [item('ỞẶỶ Ở ĐÂY', 'Sparkles', PHOTO.tools, 'Ở Ặ Ỷ ẳ ỵ'), item('ẶN Ở Ỷ', 'Leaf', PHOTO.oils), item('ỶÊU ỞẶ', 'Heart', PHOTO.consult)],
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
  one: { heading: 'Một điểm nổi bật', items: REASONS.slice(0, 1) },
  many: { heading: 'Tiện ích', intro: 'Tám tiện ích, 4 cột.', columns: '4', items: MANY },
  team: { heading: 'Đội ngũ phòng khám', intro: 'Bốn vị trí đồng hành cùng khách.', columns: '4', items: TEAM },
} satisfies Fixtures<FeatureGridProps>;
