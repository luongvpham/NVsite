/**
 * Nội dung mẫu của mục vừa thêm vào danh sách, theo loại khối: đủ chữ để thấy ngay trên trang và bấm vào sửa. Ảnh thì để
 * trống — trang đang dựng vẽ ô "Bấm để chọn ảnh", site bỏ qua mục chưa có ảnh. Test buộc mọi khối có danh sách phải có ở đây.
 */
const NEW_ITEMS: Record<string, Record<string, unknown>> = {
  Faq: { question: 'Câu hỏi mới', answer: '<p>Nhập câu trả lời ở đây.</p>' },
  FeatureGrid: { icon: 'Star', title: 'Tiêu đề mới', description: 'Nhập mô tả ở đây.' },
  Gallery: {},
  LogoStrip: {},
  Stats: { value: '0', label: 'Tên chỉ số' },
  Steps: { title: 'Bước mới', description: 'Nhập mô tả ở đây.' },
  Testimonials: { quote: 'Nhập lời khách nói ở đây.', name: 'Tên khách', role: 'Dịch vụ đã dùng' },
};

export const hasNewListItem = (type: string): boolean => Object.hasOwn(NEW_ITEMS, type);

export const newListItem = (type: string): Record<string, unknown> => ({
  ...(hasNewListItem(type) ? NEW_ITEMS[type] : undefined),
});
