import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InlineEdit } from '../lib/inline-edit/inline-edit';
import { useSessionStore } from '../stores/session-store';
import { server } from '../test/msw-server';
import { nodeEl, openFixture, validHome, validSystemContact, type Fixture } from '../test/editor-helpers';

afterEach(() => {
  useSessionStore.getState().clearSession();
});

const TARGET = { kind: 'external', url: 'https://zalo.me/1' };

const page = (children: unknown[]): Fixture => ({
  pageKind: 'Composable',
  tree: { schemaVersion: 1, id: 'root', type: 'Page', children },
});

const inlineFixture = page([
  {
    id: 'c_hero1',
    type: 'Hero',
    variant: 'Hero02',
    props: { title: 'Tiêu đề cũ', subtitle: 'Mô tả <strong>cũ</strong>', cta: { label: 'Đặt lịch', target: TARGET } },
  },
  {
    id: 'c_feat1',
    type: 'FeatureGrid',
    variant: 'FeatureGrid01',
    props: { items: [{ icon: 'Leaf', title: 'Thẻ một' }, { icon: 'Heart', title: 'Thẻ hai' }] },
  },
  { id: 'c_faq01', type: 'Faq', variant: 'Faq01', props: { items: [{ question: 'Hỏi gì?', answer: '<p>Đáp nè</p>' }] } },
  // Mục giữa không có ảnh ⇒ không hiện: chỗ sửa phải theo vị trí GỐC (R4).
  {
    id: 'c_gall1',
    type: 'Gallery',
    variant: 'Gallery01',
    props: { items: [{ image: { imageId: 'a' }, caption: 'Ảnh đầu' }, {}, { image: { imageId: 'c' }, caption: 'Ảnh ba' }] },
  },
]);

async function openInline(fixture = inlineFixture, ready = 'Tiêu đề cũ') {
  const view = openFixture(fixture);
  await screen.findByText(ready);
  return view;
}

function spot(nodeId: string, path: string): HTMLElement {
  const el = nodeEl(nodeId).querySelector<HTMLElement>(`[data-vs-edit="${path}"]`);
  if (!el) throw new Error(`Không thấy chỗ sửa ${path} ở ${nodeId}`);
  return el;
}

/** Bấm rồi gõ thay cả chữ, chưa chốt. */
function type(el: HTMLElement, text: string) {
  fireEvent.click(el);
  el.textContent = text;
}

const undo = () => screen.getByRole('button', { name: 'Hoàn tác' });
const popover = (name: string) => screen.findByRole('dialog', { name });

describe('Sửa chữ thường ngay trên trang (T10)', () => {
  it('một cú bấm vừa chọn khối vừa gõ được; Enter chốt thành MỘT bước hoàn tác', async () => {
    await openInline();
    type(spot('c_hero1', 'title'), 'Tiêu đề mới');
    expect(nodeEl('c_hero1')).toHaveAttribute('data-selected', 'true');
    expect(undo()).toBeDisabled(); // đang gõ thì chưa đụng tới cây

    fireEvent.keyDown(spot('c_hero1', 'title'), { key: 'Enter' });
    expect(spot('c_hero1', 'title')).toHaveTextContent('Tiêu đề mới');

    fireEvent.click(undo());
    expect(spot('c_hero1', 'title')).toHaveTextContent('Tiêu đề cũ');
    expect(undo()).toBeDisabled();
  });

  it('bấm sang chỗ khác ⇒ chốt chỗ cũ rồi mở chỗ mới; Escape ⇒ bỏ', async () => {
    await openInline();
    type(spot('c_hero1', 'title'), 'Một');
    type(spot('c_feat1', 'items.1.title'), 'Hai');
    expect(spot('c_hero1', 'title')).toHaveTextContent('Một');
    expect(nodeEl('c_feat1')).toHaveAttribute('data-selected', 'true');

    fireEvent.keyDown(spot('c_feat1', 'items.1.title'), { key: 'Escape' });
    expect(spot('c_feat1', 'items.1.title')).toHaveTextContent('Thẻ hai');
  });

  it('Delete và Ctrl+Z lúc đang gõ không chạm tới khối (R3)', async () => {
    await openInline();
    type(spot('c_feat1', 'items.0.title'), 'Đã đổi');
    const title = spot('c_hero1', 'title');
    fireEvent.click(title);
    fireEvent.keyDown(title, { key: 'Delete' });
    fireEvent.keyDown(title, { key: 'z', ctrlKey: true });
    expect(nodeEl('c_hero1')).toBeInTheDocument();
    expect(spot('c_feat1', 'items.0.title')).toHaveTextContent('Đã đổi'); // Ctrl+Z không hoàn tác khối khác
  });

  it('bôi đen chữ rồi nhả chuột ngoài mép ô ⇒ vẫn đang gõ; nhấn từ ngoài thì mới là bấm ra ngoài', async () => {
    await openInline();
    const title = spot('c_hero1', 'title');
    fireEvent.click(title);
    fireEvent.pointerDown(title);
    fireEvent.click(nodeEl('c_hero1')); // trình duyệt bắn click ở tổ tiên chung của chỗ nhấn và chỗ nhả
    expect(title).toHaveAttribute('contenteditable');

    fireEvent.pointerDown(nodeEl('c_hero1'));
    fireEvent.click(nodeEl('c_hero1'));
    expect(title).not.toHaveAttribute('contenteditable');
  });

  it('đang gõ: trạng thái là "Chưa lưu"; Enter xong focus về khung khối', async () => {
    await openInline();
    type(spot('c_hero1', 'title'), 'Mới');
    expect(screen.getByTestId('autosave-status')).toHaveTextContent('Chưa lưu');
    fireEvent.keyDown(spot('c_hero1', 'title'), { key: 'Enter' });
    expect(document.activeElement).toBe(nodeEl('c_hero1'));
  });

  it('header/footer tải xong giữa lúc đang gõ ⇒ đợi gõ xong mới hiện', async () => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    openFixture(inlineFixture);
    server.use(
      http.get('*/api/shops/:shopId/website', async () => {
        await gate;
        return HttpResponse.json({ id: 'w1', status: 'Draft', defaultLocale: 'vi', locales: ['vi'], trackingSnippets: {}, homePageId: 'p-1' });
      }),
      http.get('*/api/shops/:shopId/website/pages', () =>
        HttpResponse.json([{ id: 'p-1', slug: '', title: 'Trang chủ', kind: 'Composable', systemType: null, isEnabled: true, isHomePage: true }]),
      ),
      http.get('*/api/shops/:shopId', () => HttpResponse.json({ id: 'shop-1', name: 'Spa ABC', slug: 'spa-abc', kind: 'Hosted', logoUrl: null })),
    );
    await screen.findByText('Tiêu đề cũ');
    const title = spot('c_hero1', 'title');
    type(title, 'Đang gõ');
    release();
    await screen.findByText('Trang chủ'); // tên trang ở thanh trên = dữ liệu đã về
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(title.isConnected).toBe(true);
    expect(title).toHaveAttribute('contenteditable');

    fireEvent.keyDown(title, { key: 'Enter' });
    await waitFor(() => { expect(screen.getByTestId('editor-canvas').querySelector('header')).not.toBeNull(); });
    expect(spot('c_hero1', 'title')).toHaveTextContent('Đang gõ');
  });

  it('Engine từ chối ⇒ trả chữ cũ và nói lý do ngay trên trang', async () => {
    await openInline();
    // Ô gõ tự cắt theo maxLength nên giả lập lời từ chối ở đúng cửa ghi vào cây.
    const update = vi.spyOn(InlineEdit.prototype, 'update').mockReturnValueOnce('Không nhận chữ này.');
    type(spot('c_hero1', 'title'), 'Chữ mới');
    fireEvent.keyDown(spot('c_hero1', 'title'), { key: 'Enter' });
    expect(spot('c_hero1', 'title')).toHaveTextContent('Tiêu đề cũ');
    expect(screen.getByRole('alert')).toHaveTextContent('Không nhận chữ này.');
    update.mockRestore();
  });

  it('câu trả lời Hỏi đáp luôn mở trong editor nên bấm sửa được', async () => {
    await openInline();
    expect(nodeEl('c_faq01').querySelector('details')).toHaveAttribute('open');
  });
});

describe('Chữ đang gõ dở không bị bỏ sót (R2)', () => {
  it('Xem trước: chữ vừa gõ vào cây trước khi mở', async () => {
    await openInline();
    type(spot('c_hero1', 'title'), 'Đang gõ dở');
    fireEvent.click(screen.getByRole('button', { name: 'Xem trước' }));
    expect(spot('c_hero1', 'title')).not.toHaveAttribute('contenteditable');
    expect(spot('c_hero1', 'title')).toHaveTextContent('Đang gõ dở');
    expect(screen.getByRole('button', { name: 'Hoàn tác', hidden: true })).toBeEnabled();
  });

  it('Xuất bản: chữ vừa gõ nằm trong bản được lưu trước khi xuất bản', async () => {
    const saved: unknown[] = [];
    server.use(
      http.put('*/api/shops/:shopId/website/pages/:pageId/draft', async ({ request }) => {
        saved.push(await request.json());
        return HttpResponse.json({ version: 2, isDirty: true, sanitized: false });
      }),
    );
    await openInline();
    type(spot('c_hero1', 'title'), 'Đang gõ dở');
    fireEvent.click(screen.getByRole('button', { name: 'Xuất bản' }));
    await waitFor(() => {
      expect(JSON.stringify(saved[0])).toContain('Đang gõ dở');
    });
  });

  it('rời trang: bị hỏi lại vì còn thay đổi', async () => {
    await openInline();
    type(spot('c_hero1', 'title'), 'Đang gõ dở');
    fireEvent.click(screen.getByRole('link', { name: /Trang|trang/ }));
    expect(await screen.findByRole('dialog')).toHaveTextContent(/chưa lưu/i);
  });
});

describe('Sửa chữ có định dạng ngay trên trang (T11)', () => {
  const editor = () => screen.findByTestId('richtext-editable');

  it('trình soạn đứng đúng chỗ chữ gốc, thanh định dạng nằm ngoài trang; Escape đóng', async () => {
    await openInline();
    const original = spot('c_hero1', 'subtitle');
    fireEvent.click(original);
    const area = await editor();
    await waitFor(() => { expect(original.style.display).toBe('none'); });

    expect(area).toHaveAccessibleName('Mô tả ngắn');
    expect(area.innerHTML).toContain('cũ');
    expect(area.className).toContain(original.className);
    expect(original.previousElementSibling?.contains(area)).toBe(true);
    const bar = screen.getByRole('toolbar', { name: 'Định dạng văn bản' });
    expect(screen.getByTestId('editor-canvas').contains(bar)).toBe(false);
    expect(within(bar).queryByRole('combobox')).toBeNull(); // profile `inline` không có kiểu khối

    fireEvent.keyDown(area, { key: 'Escape' });
    expect(screen.queryByTestId('richtext-editable')).toBeNull();
    expect(original.style.display).toBe('');
  });

  it('bấm ra ngoài thì đóng; bấm vào thanh định dạng thì không', async () => {
    await openInline();
    fireEvent.click(spot('c_faq01', 'items.0.answer'));
    await editor();
    await screen.findByRole('toolbar', { name: 'Định dạng văn bản' });

    fireEvent.pointerDown(screen.getByRole('combobox', { name: 'Kiểu khối' }));
    expect(screen.getByTestId('richtext-editable')).toBeInTheDocument();

    fireEvent.pointerDown(document.body);
    await waitFor(() => { expect(screen.queryByTestId('richtext-editable')).toBeNull(); });
  });
});

describe('Đổi icon, nút, ảnh ngay trên trang (T12)', () => {
  it('icon: chọn trong khung nổi ⇒ đúng thẻ đổi; Delete trong khung không xoá khối', async () => {
    await openInline();
    fireEvent.click(spot('c_feat1', 'items.1.icon'));
    const icons = await popover('Biểu tượng');
    const star = within(icons).getByRole('radio', { name: 'Star' });
    fireEvent.keyDown(star, { key: 'Delete' });
    fireEvent.click(star);

    expect(spot('c_feat1', 'items.1.icon').getAttribute('class')).toContain('lucide-star');
    expect(spot('c_feat1', 'items.0.icon').getAttribute('class')).toContain('lucide-leaf');
  });

  it('nút: sửa chữ và link tại chỗ, không điều hướng; link hỏng bị giữ lại kèm lý do', async () => {
    const { router } = await openInline();
    const before = router.state.location.href;
    expect(fireEvent.click(spot('c_hero1', 'cta'))).toBe(false);
    const form = await popover('Nút hành động');
    fireEvent.change(within(form).getByDisplayValue('Đặt lịch'), { target: { value: 'Gọi ngay' } });
    const link = within(form).getByRole('textbox', { name: 'Liên kết tới' });
    fireEvent.change(link, { target: { value: 'tel:0900' } });
    expect(spot('c_hero1', 'cta')).toHaveTextContent('Gọi ngay');
    expect(spot('c_hero1', 'cta')).toHaveAttribute('href', 'tel:0900');

    fireEvent.change(link, { target: { value: 'javascript:alert(1)' } });
    expect(within(form).getByText(/Chưa dùng được/)).toBeInTheDocument();
    expect(spot('c_hero1', 'cta')).toHaveAttribute('href', 'tel:0900');
    expect(router.state.location.href).toBe(before);
  });

  it('ảnh trong thư viện: mục giữa trống ⇒ bấm ảnh thứ hai trên màn vẫn sửa đúng mục thứ ba (R4)', async () => {
    await openInline();
    expect(nodeEl('c_gall1').querySelectorAll('[data-vs-edit$=".image"]')).toHaveLength(2);
    fireEvent.click(spot('c_gall1', 'items.2.image'));
    const picker = await popover('Ảnh');
    fireEvent.change(within(picker).getByPlaceholderText(/Mô tả ảnh/), { target: { value: 'Phòng ba' } });
    expect(spot('c_gall1', 'items.2.image').outerHTML).toContain('Phòng ba');
    expect(spot('c_gall1', 'items.0.image').outerHTML).not.toContain('Phòng ba');
  });

  it('mở hộp tải ảnh từ khung nổi ⇒ khung không tự đóng', async () => {
    await openInline();
    fireEvent.click(spot('c_gall1', 'items.0.image'));
    fireEvent.click(within(await popover('Ảnh')).getByRole('button', { name: 'Tải ảnh lên' }));
    expect(await screen.findByRole('dialog', { name: 'Tải ảnh lên' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Ảnh', hidden: true })).toBeInTheDocument();
  });

  it('khối có ảnh: nút đổi ảnh trên thanh của khối (ảnh nền nằm dưới chữ, không bấm trúng được)', async () => {
    openFixture(validHome);
    fireEvent.click(await screen.findByText('Chào mừng'));
    fireEvent.click(screen.getByRole('button', { name: 'Ảnh' }));
    expect(await popover('Ảnh')).toBeInTheDocument();

    fireEvent.click(nodeEl('c_rich1'));
    expect(screen.queryByRole('button', { name: 'Ảnh' })).toBeNull();
  });
});

describe('Chỗ không sửa ở đây', () => {
  it('trang hệ thống: nội dung được phép vẫn sửa tại chỗ', async () => {
    await openInline(validSystemContact, 'Liên hệ với chúng tôi');
    fireEvent.click(spot('c_cont1', 'content'));
    expect(await screen.findByTestId('richtext-editable')).toBeInTheDocument();
    await act(async () => { await Promise.resolve(); });
  });
});
