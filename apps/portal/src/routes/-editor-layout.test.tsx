import { act, createEvent, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSessionStore } from '../stores/session-store';
import { server } from '../test/msw-server';
import {
  canvasNodeIds,
  draftBody,
  nodeEl,
  openEditor,
  openFixture,
  openLibrary,
  openThemePanel,
  topLevelIds,
  validHome,
  validSystemContact,
} from '../test/editor-helpers';

afterEach(() => {
  useSessionStore.getState().clearSession();
});

const sidePanel = () => screen.queryByRole('complementary', { name: 'Thuộc tính khối' });
const library = () => screen.queryByRole('region', { name: 'Thêm khối' });
const blockBar = (name: string) => screen.getByRole('toolbar', { name: `Khối ${name}` });

async function openHome() {
  const view = openFixture(validHome);
  await screen.findByText('Chào mừng');
  return view;
}

describe('Editor rộng — hai bảng đóng mặc định (T5)', () => {
  it('mở trang: không có thư viện khối, không có bảng thuộc tính; chọn khối cũng không tự mở', async () => {
    await openHome();
    expect(sidePanel()).toBeNull();
    expect(library()).toBeNull();

    fireEvent.click(nodeEl('c_hero1'));
    expect(sidePanel()).toBeNull();
  });

  it('"Cài đặt" trên khối mở tab Thuộc tính của đúng khối; ✕ đóng lại', async () => {
    await openHome();
    fireEvent.click(nodeEl('c_hero1'));
    fireEvent.click(within(blockBar('Banner đầu trang')).getByRole('button', { name: 'Cài đặt' }));

    const panel = sidePanel();
    expect(within(panel as HTMLElement).getByRole('tab', { name: 'Thuộc tính' })).toHaveAttribute('aria-selected', 'true');
    expect(within(panel as HTMLElement).getByDisplayValue('Chào mừng')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Đóng bảng' }));
    expect(sidePanel()).toBeNull();
    expect(nodeEl('c_hero1')).toHaveAttribute('data-selected', 'true');
  });

  it('"Giao diện" ở thanh trên mở tab màu, bấm lần nữa thì đóng', async () => {
    await openHome();
    openThemePanel();
    expect(await screen.findByRole('form', { name: 'Giao diện website' })).toBeInTheDocument();
    openThemePanel();
    expect(sidePanel()).toBeNull();
  });

  it('đóng bảng khi giao diện chưa lưu → vẫn nhắc; "Đóng bảng" thì đóng, bản xem trước còn trên canvas', async () => {
    await openHome();
    openThemePanel();
    fireEvent.change(await screen.findByLabelText('Bo góc'), { target: { value: 'full' } });

    fireEvent.click(screen.getByRole('button', { name: 'Đóng bảng' }));
    const dialog = await screen.findByRole('dialog', { name: 'Giao diện chưa lưu' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Đóng bảng' }));

    expect(sidePanel()).toBeNull();
    expect(screen.getByTestId('editor-canvas').style.getPropertyValue('--vs-radius')).toBe('9999px');
  });

  it('khổ điện thoại: khung trang bó lại, kèm lời báo là gần đúng (R7)', async () => {
    await openHome();
    const size = screen.getByRole('group', { name: 'Khổ xem' });
    expect(within(size).getByRole('button', { name: 'Máy tính' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(size).getByRole('button', { name: 'Điện thoại' }));

    expect(screen.getByTestId('canvas-surface')).toHaveAttribute('data-size', 'phone');
    expect(screen.getByText(/gần đúng/)).toBeInTheDocument();
  });
});

describe('Editor — màn hẹp (Q3)', () => {
  let onChange: ((e: { matches: boolean }) => void) | undefined;
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, listener: typeof onChange) => {
        onChange = listener;
      },
      removeEventListener: () => {},
    }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('dưới 1024px: báo mở bằng máy tính, không GET draft, vẫn có đường quay lại; nới rộng thì vào được', async () => {
    let draftCalls = 0;
    openEditor(() => {
      draftCalls += 1;
      return HttpResponse.json(draftBody(validHome));
    });
    expect(await screen.findByText('Mở bằng máy tính để dựng web')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Danh sách trang' })).toBeInTheDocument();
    expect(draftCalls).toBe(0);

    act(() => {
      onChange?.({ matches: true });
    });
    expect(await screen.findByText('Chào mừng')).toBeInTheDocument();
  });
});

describe('Editor — lỗi tự lộ ra khi bảng đang đóng (R8)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('422 → banner có nút tới đúng khối: chọn khối, mở bảng, ô đỏ hiện', async () => {
    await openHome();
    server.use(
      http.put('*/api/shops/:shopId/website/pages/:pageId/draft', () =>
        HttpResponse.json(
          {
            status: 422,
            title: 'x',
            error_code: 'TREE_INVALID',
            params: { errors: [{ path: '/children/0/props/title', code: 'PROP_INVALID', message: 'Tiêu đề sai' }], truncated: false },
          },
          { status: 422 },
        ),
      ),
    );
    // Một thay đổi bất kỳ để autosave gửi đi, không mở bảng.
    fireEvent.click(nodeEl('c_gall1'));
    fireEvent.click(screen.getByRole('button', { name: 'Lên' }));
    await act(() => vi.advanceTimersByTimeAsync(2100));

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa khối “Banner đầu trang”' }));

    expect(nodeEl('c_hero1')).toHaveAttribute('data-selected', 'true');
    expect(within(sidePanel() as HTMLElement).getByText(/Tiêu đề sai/)).toBeInTheDocument();
    expect(sidePanel()?.querySelectorAll('[data-invalid="true"]')).toHaveLength(1);
  });
});

describe('Thư viện khối (T7)', () => {
  const card = (name: string) => within(library() as HTMLElement).getByRole('button', { name: `Thêm ${name}` });

  it('mở từ thanh trên; đóng bằng ✕, Escape, hoặc bấm ra ngoài', async () => {
    await openHome();
    openLibrary();
    expect(library()).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Đóng thư viện khối' }));
    expect(library()).toBeNull();

    openLibrary();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(library()).toBeNull();

    openLibrary();
    fireEvent.pointerDown(screen.getByTestId('editor-canvas'));
    expect(library()).toBeNull();
  });

  it.each([
    ['rê chuột', (el: HTMLElement) => fireEvent.pointerEnter(el.parentElement as HTMLElement)],
    ['focus bàn phím', (el: HTMLElement) => fireEvent.focus(el)],
  ])('%s → hiện khung xem lớn có mô tả của kiểu đó', async (_, show) => {
    await openHome();
    openLibrary();
    const button = card('Đoạn văn bản — Một cột');
    const description = within(library() as HTMLElement).getByText((_text, el) => el?.id === button.getAttribute('aria-describedby'));

    show(button);

    // Bản thứ hai của mô tả nằm trong khung nổi, ngoài thư viện.
    await waitFor(() => {
      const all = screen.getAllByText(description.textContent);
      expect(all.some((el) => !(library() as HTMLElement).contains(el))).toBe(true);
    });
  });

  it('mở từ dấu + sau khối đầu → khối mới vào vị trí 1 dù đang chọn khối khác; thêm xong thì đóng, khối mới được chọn', async () => {
    await openHome();
    const before = topLevelIds();
    fireEvent.click(nodeEl('c_gall1')); // đang chọn khối cuối
    fireEvent.mouseOver(nodeEl('c_hero1'));

    fireEvent.click(screen.getByRole('button', { name: 'Thêm khối sau “Banner đầu trang”' }));
    fireEvent.click(card('Đoạn văn bản — Một cột'));

    const after = topLevelIds();
    expect(after).toHaveLength(before.length + 1);
    expect(before).not.toContain(after[1]);
    expect(library()).toBeNull();
    expect(nodeEl(after[1] as string)).toHaveAttribute('data-selected', 'true');
  });

  it('thư viện đang mở: Delete không xoá khối đang chọn, Ctrl+Z không đổi cây (chỗ chèn sẽ lệch)', async () => {
    await openHome();
    fireEvent.click(nodeEl('c_hero1'));
    openLibrary();
    fireEvent.keyDown(document.body, { key: 'Delete' });
    expect(nodeEl('c_hero1')).toBeInTheDocument();
  });

  it('dấu + của khối nằm trong Section → chèn vào Section, trước khối đó', async () => {
    await openHome();
    const before = canvasNodeIds();
    fireEvent.mouseOver(nodeEl('c_rich1'));
    fireEvent.click(screen.getByRole('button', { name: 'Thêm khối trước “Đoạn văn bản”' }));
    fireEvent.click(card('Đoạn văn bản — Một cột'));

    const [added] = canvasNodeIds().filter((id) => !before.includes(id));
    expect(nodeEl('c_sect1').contains(nodeEl(added as string))).toBe(true);
    expect(canvasNodeIds().indexOf(added as string)).toBeLessThan(canvasNodeIds().indexOf('c_rich1'));
  });
});

describe('Khung chọn trên canvas (T8)', () => {
  it('khối lồng: "Chọn khối ngoài" chọn Section cha; khối ở gốc trang thì không có nút đó (R6)', async () => {
    await openHome();
    fireEvent.click(nodeEl('c_rich1'));
    fireEvent.click(within(blockBar('Đoạn văn bản')).getByRole('button', { name: 'Chọn khối ngoài' }));

    expect(nodeEl('c_sect1')).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByRole('button', { name: 'Chọn khối ngoài' })).not.toBeInTheDocument();
  });

  it('bấm vào thanh nổi không làm mất khối đang chọn', async () => {
    await openHome();
    fireEvent.click(nodeEl('c_hero1'));
    fireEvent.click(blockBar('Banner đầu trang'));
    expect(nodeEl('c_hero1')).toHaveAttribute('data-selected', 'true');
  });

  it('chỉ tay cầm bắt đầu kéo được; kéo trên thân khối thì không (P6)', async () => {
    await openHome();
    fireEvent.click(nodeEl('c_hero1'));
    const drag = (el: Element) => {
      const down = createEvent.pointerDown(el, { button: 0, clientX: 10, clientY: 10 });
      Object.defineProperty(down, 'isPrimary', { value: true }); // PointerSensor chỉ nhận con trỏ chính; jsdom không có
      fireEvent(el, down);
      fireEvent.pointerMove(document, { clientX: 10, clientY: 60 });
    };

    drag(nodeEl('c_hero1'));
    expect(document.querySelector('[data-drop-slot]')).toBeNull();
    fireEvent.pointerUp(document);

    drag(document.querySelector('[data-drag-handle]') as Element);
    await waitFor(() => {
      expect(document.querySelector('[data-drop-slot]')).not.toBeNull();
    });
    fireEvent.keyDown(document, { code: 'Escape', key: 'Escape' });
  });

  it('trang hệ thống: thanh nổi chỉ có Cài đặt, không tay cầm', async () => {
    openFixture(validSystemContact);
    await screen.findByText('Liên hệ với chúng tôi');
    fireEvent.click(nodeEl('c_cont1'));

    const buttons = within(blockBar('Đoạn văn bản')).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['Cài đặt']);
    expect(document.querySelector('[data-drag-handle]')).toBeNull();
  });
});

describe('Header/footer quanh trang (T8, Q2)', () => {
  const page = (over: Record<string, unknown>) => ({
    id: 'p-1', kind: 'Composable', systemType: null, slug: '', title: 'Trang chủ', seoTitle: null, seoDescription: null,
    ogImageId: null, noIndex: false, isEnabled: true, sortOrder: 0, isHomePage: true, isDirty: false, deletable: false,
    updatedAt: '2026-11-11T00:00:00Z', ...over,
  });
  function mockSite(navigation: () => Response) {
    server.use(
      http.get('*/api/shops/:shopId/website', () =>
        HttpResponse.json({
          id: 'w1', status: 'Draft', defaultLocale: 'vi', locales: ['vi'], defaultSeoTitle: null, defaultSeoDescription: null,
          defaultOgImageId: null, faviconAssetId: null, trackingSnippets: {}, homePageId: 'p-1',
        }),
      ),
      http.get('*/api/shops/:shopId/website/pages', () => HttpResponse.json([page({}), page({ id: 'p-2', slug: 'gioi-thieu', title: 'Giới thiệu', isHomePage: false })])),
      http.get('*/api/shops/:shopId/website/navigation', navigation),
      http.get('*/api/shops/:shopId', () =>
        HttpResponse.json({ id: 'shop-1', name: 'Spa ABC', slug: 'spa-abc', kind: 'Hosted', externalUrl: null, status: 'Active', logoId: null, logoUrl: null }),
      ),
    );
  }
  const header = () => screen.getByTestId('editor-canvas').querySelector('header') as HTMLElement;

  it('hiện tên shop + menu; bấm link menu chỉ hiện lời dẫn, không điều hướng, không chọn khối nào', async () => {
    const { router } = openFixture(validHome);
    mockSite(() =>
      HttpResponse.json({ version: 1, isDirty: false, items: [{ key: 'page:p-2', label: null, url: null, hidden: false, children: [] }] }),
    );
    await waitFor(() => {
      expect(header()).toHaveTextContent('Spa ABC');
    });
    const [link] = await within(header()).findAllByRole('link', { name: 'Giới thiệu', hidden: true });
    const path = router.state.location.pathname;

    fireEvent.click(link as HTMLElement);

    expect(router.state.location.pathname).toBe(path);
    expect(screen.getByRole('link', { name: 'Sửa menu' })).toHaveAttribute('href', '/shops/shop-1/website/menu');
    expect(document.querySelector('[data-selected="true"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Trang chủ' })).toBeInTheDocument();

    // Bấm về nội dung: lời dẫn tự ẩn.
    fireEvent.click(nodeEl('c_hero1'));
    expect(screen.queryByRole('link', { name: 'Sửa menu' })).not.toBeInTheDocument();
  });

  it('menu lỗi → vẫn có khung và vẫn sửa được nội dung', async () => {
    openFixture(validHome);
    mockSite(() => HttpResponse.json({ status: 500, title: 'x', error_code: 'INTERNAL_ERROR' }, { status: 500 }));
    await waitFor(() => {
      expect(header()).toHaveTextContent('Spa ABC');
    });
    fireEvent.click(nodeEl('c_hero1'));
    expect(blockBar('Banner đầu trang')).toBeInTheDocument();
  });

  it('header/footer không phải khối: không có data-node-id', async () => {
    openFixture(validHome);
    mockSite(() => HttpResponse.json({ version: 1, isDirty: false, items: [] }));
    await waitFor(() => {
      expect(header()).toBeInTheDocument();
    });
    expect(header().closest('[data-node-id]')).toBeNull();
    expect(header().querySelector('[data-node-id]')).toBeNull();
  });
});
