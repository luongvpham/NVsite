import type { StyleChoice } from '../route';

/**
 * Trang mẫu "spa" (WEBSITE-011 T6): đủ 8 loại khối (9 khối, thêm một dải nền primary) của một trang chủ spa, nội dung tiếng Việt thật, để người xem một phong
 * cách trên cả trang chứ không phải từng khối rời. `imageId` = `spa/{vị trí}` theo `Docs/tasks/WEBSITE-011/image-library.json`
 * (kit "spa"); `alt` chép từ file đó (A7). Dữ liệu dịch vụ của `ServiceGrid` lấy từ dữ liệu bind của lab, như site thật.
 * Lab không import `builder-core`/`api-sdk` nên đây là dữ liệu thuần, không dựng qua kiểu của chúng.
 */
export interface LabPageBlock {
  type: string;
  variant: string;
  props: Record<string, unknown>;
}

export interface LabPage {
  id: string;
  shopName: string;
  /** Phong cách mặc định của bộ ảnh/trang này — mục lục & toolbar dẫn vào bằng `?style=` này; URL trần vẫn là `none` (R7). */
  defaultStyle: StyleChoice;
  menu: { label: string; href: string }[];
  blocks: LabPageBlock[];
}

const link = (label: string) => ({ label, target: { kind: 'external', url: 'https://vsite.vn' } });
const img = (slot: string, alt: string) => ({ imageId: `spa/${slot}`, alt });

export const SPA_PAGE: LabPage = {
  id: 'spa',
  shopName: 'Lá Spa & Beauty',
  defaultStyle: 'elegant',
  menu: [
    { label: 'Trang chủ', href: '#' },
    { label: 'Dịch vụ', href: '#' },
    { label: 'Bảng giá', href: '#' },
    { label: 'Liên hệ', href: '#' },
  ],
  blocks: [
    {
      type: 'Hero',
      variant: 'Hero01',
      props: {
        eyebrow: 'Spa & làm đẹp · Quận 3',
        title: 'Chậm lại một chút, để làn da và tâm trí được nghỉ ngơi',
        subtitle: 'Chăm sóc da, massage tinh dầu và gội đầu dưỡng sinh trong không gian riêng tư, yên tĩnh giữa trung tâm thành phố.',
        image: img('hero-01-dark', 'Spa & làm đẹp (spa, salon, nail) — ảnh hero tông tối'),
        overlayOpacity: 40,
        align: 'left',
        cta: link('Đặt lịch hẹn'),
        cta2: link('Xem bảng giá'),
      },
    },
    {
      type: 'FeatureGrid',
      variant: 'FeatureGrid02',
      props: {
        heading: 'Vì sao khách chọn Lá Spa',
        intro: 'Bốn điều chúng tôi giữ nguyên từ ngày đầu mở cửa, dù đông khách đến đâu.',
        columns: '4',
        items: [
          { title: 'Dụng cụ tiệt trùng', description: 'Mọi dụng cụ được tiệt trùng sau mỗi lượt, khăn dùng một lần.', image: img('feature-01', 'Dụng cụ tiệt trùng') },
          { title: 'Mỹ phẩm chính hãng', description: 'Sản phẩm có nguồn gốc rõ ràng, phù hợp từng loại da.', image: img('feature-02', 'Mỹ phẩm chính hãng') },
          { title: 'Chuyên viên tận tâm', description: 'Lắng nghe tình trạng da và sức khoẻ trước khi bắt đầu liệu trình.', image: img('feature-03', 'Chuyên viên tận tâm') },
          { title: 'Phòng riêng yên tĩnh', description: 'Mỗi khách một phòng riêng, nhạc nhẹ và ánh sáng dịu.', image: img('feature-04', 'Phòng riêng yên tĩnh') },
        ],
      },
    },
    {
      type: 'ImageText',
      variant: 'ImageText01',
      props: {
        heading: 'Mười năm chăm sóc, từ một căn phòng nhỏ',
        body:
          '<p>Lá Spa bắt đầu năm 2014 chỉ với hai giường trị liệu. Điều chúng tôi giữ lại đến hôm nay là cách làm: ' +
          '<strong>tư vấn kỹ trước khi làm</strong>, không bán liệu trình khách không cần.</p>' +
          '<ul><li>Hơn 20.000 lượt khách quay lại</li><li>12 chuyên viên có chứng chỉ</li><li>Tinh dầu và thảo dược rõ nguồn gốc</li></ul>',
        image: img('imagetext-01', 'Spa & làm đẹp (spa, salon, nail) — không gian'),
        imagePosition: 'left',
        cta: link('Tìm hiểu về chúng tôi'),
        background: 'surface',
      },
    },
    {
      type: 'ServiceGrid',
      variant: 'ServiceGrid01',
      props: { heading: 'Dịch vụ nổi bật', showPrice: true, columns: 3, source: { source: 'Service' } },
    },
    {
      type: 'Testimonials',
      variant: 'Testimonials01',
      props: {
        heading: 'Khách hàng nói gì về Lá Spa',
        items: [
          { quote: 'Không gian rất yên tĩnh, chuyên viên nhẹ tay và hỏi kỹ về vai gáy của mình. Ngủ ngon hẳn cả tuần sau đó.', name: 'Chị Lan', role: 'Khách quen 3 năm' },
          { quote: 'Da sáng và mịn hơn rõ rệt sau liệu trình đầu tiên. Giá hợp lý so với chất lượng.', name: 'Chị Thu Hà', role: 'Nhân viên văn phòng' },
          { quote: 'Đặt lịch online nhanh, đến nơi là được phục vụ ngay, không phải chờ đợi.', name: 'Chị Hoa', role: 'Khách mới' },
        ],
      },
    },
    {
      // Dải nền primary (khung màu, R3): nút chính + nút phụ trên nền primary — để cổng mắt thấy cả hai phong cách ở đây.
      type: 'CtaBand',
      variant: 'CtaBand01',
      props: {
        heading: 'Ưu đãi tháng này: giảm 20% liệu trình đầu tiên',
        text: 'Áp dụng cho khách mới đặt lịch trong tháng, kèm một buổi soi da và tư vấn miễn phí.',
        cta: link('Nhận ưu đãi'),
        cta2: link('Xem điều kiện'),
      },
    },
    {
      type: 'Gallery',
      variant: 'Gallery01',
      props: {
        heading: 'Không gian của chúng tôi',
        columns: 3,
        items: [
          { image: img('gallery-01', 'Toàn cảnh spa'), caption: 'Toàn cảnh spa' },
          { image: img('gallery-02', 'Quầy lễ tân'), caption: 'Quầy lễ tân' },
          { image: img('gallery-03', 'Phòng dịch vụ'), caption: 'Phòng dịch vụ' },
          { image: img('gallery-04', 'Kệ sản phẩm'), caption: 'Kệ sản phẩm' },
          { image: img('gallery-05', 'Đôi tay chuyên viên'), caption: 'Đôi tay chuyên viên' },
          { image: img('gallery-06', 'Mặt tiền'), caption: 'Mặt tiền' },
        ],
      },
    },
    {
      type: 'Faq',
      variant: 'Faq01',
      props: {
        heading: 'Câu hỏi thường gặp',
        intro: 'Chưa thấy câu trả lời? Gọi <strong>0900 000 000</strong> để được tư vấn.',
        background: 'surface',
        items: [
          { question: 'Tôi có cần đặt lịch trước không?', answer: '<p>Nên đặt trước ít nhất <strong>2 giờ</strong> để giữ phòng. Khách đến trực tiếp vẫn được phục vụ nếu còn chỗ.</p>' },
          { question: 'Liệu trình massage kéo dài bao lâu?', answer: '<p>Có ba gói: 60 phút thư giãn cơ bản, 90 phút kèm đá nóng và 120 phút trọn gói thảo mộc.</p>' },
          { question: 'Spa có chỗ đỗ xe không?', answer: '<p>Có, bãi đỗ xe máy và ô tô miễn phí ngay trước cửa.</p>' },
          { question: 'Tôi có thể đổi hoặc huỷ lịch không?', answer: '<p>Đổi hoặc huỷ miễn phí trước giờ hẹn 4 tiếng.</p>' },
        ],
      },
    },
    {
      type: 'CtaBand',
      variant: 'CtaBand02',
      props: {
        heading: 'Sẵn sàng cho một buổi nghỉ ngơi?',
        text: 'Đặt lịch trước 24 giờ để giữ phòng riêng và nhận trà thảo mộc miễn phí sau liệu trình.',
        image: img('cta-01-dark', 'Spa & làm đẹp (spa, salon, nail) — nền dải kêu gọi'),
        cta: link('Đặt lịch ngay'),
        cta2: link('Gọi 0900 000 000'),
      },
    },
  ],
};

export const LAB_PAGES: Record<string, LabPage> = { spa: SPA_PAGE };
