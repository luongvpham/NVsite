import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ShopSummaryDto } from '@vsite/api-sdk';
import { EDITOR_PATH, openFixture, validHome } from '../test/editor-helpers';
import { server } from '../test/msw-server';
import { renderApp } from '../test/render-app';
import { useSessionStore } from '../stores/session-store';

/** WEBSITE-016 T3 — khung quản trị: menu trái, ô chuyển shop, thanh trên, ngăn kéo trên màn hẹp. */

afterEach(() => {
  vi.unstubAllEnvs();
  useSessionStore.getState().clearSession();
});

function shop(id: string, name: string, roleCode = 'Owner', overrides: Partial<ShopSummaryDto> = {}): ShopSummaryDto {
  return { id, name, slug: id, kind: 'Hosted', status: 'Active', roleCode, logoUrl: null, ...overrides };
}

const service = { groups: '*/api/shops/:shopId/service-groups', list: '*/api/shops/:shopId/services' };

/** Đăng nhập, trả danh sách shop và ghi lại mọi request website/catalog (thứ chỉ Owner được gọi, #100). */
function signIn(shops: ShopSummaryDto[]) {
  const ownerOnlyCalls: string[] = [];
  const track = (body: () => Response) => ({ request }: { request: Request }) => {
    ownerOnlyCalls.push(new URL(request.url).pathname);
    return body();
  };
  useSessionStore.getState().setSession({ accessToken: 't' });
  server.use(
    http.get('*/api/shops', () => HttpResponse.json(shops)),
    http.get('*/api/shops/:shopId', ({ params }) => {
      const found = shops.find((s) => s.id === params.shopId);
      return HttpResponse.json({ ...found, externalUrl: null });
    }),
    http.get(service.groups, track(() => HttpResponse.json([]))),
    http.get(service.list, track(() => HttpResponse.json([]))),
    http.get('*/api/shops/:shopId/website', track(() => HttpResponse.json({ status: 404, error_code: 'WEBSITE_NOT_FOUND' }, { status: 404 }))),
  );
  return { ownerOnlyCalls };
}

const sidebar = () => screen.findByRole('navigation', { name: 'Menu shop' });
const linkNames = (nav: HTMLElement) => within(nav).getAllByRole('link').map((a) => a.textContent);

describe('Khung quản trị — menu trái', () => {
  it('Owner thấy đủ mục Website, Dịch vụ, Hồ sơ shop; mục đang mở có aria-current', async () => {
    signIn([shop('shop-1', 'Spa ABC')]);
    renderApp('/shops/shop-1/services');
    const nav = await sidebar();
    await within(nav).findByRole('link', { name: 'Trang' });

    expect(linkNames(nav)).toEqual(['Trang', 'Menu', 'Lịch sử xuất bản', 'Dịch vụ', 'Hồ sơ shop']);
    expect(within(nav).getByRole('link', { name: 'Dịch vụ' })).toHaveAttribute('aria-current', 'page');
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('Manager chỉ thấy Hồ sơ shop và không phát request website/catalog nào', async () => {
    const { ownerOnlyCalls } = signIn([shop('shop-1', 'Spa ABC', 'Manager')]);
    renderApp('/shops/shop-1');
    const nav = await sidebar();
    await within(nav).findByRole('button', { name: /Spa ABC/ });
    expect(await screen.findByLabelText('Tên shop')).toBeInTheDocument();

    expect(linkNames(nav)).toEqual(['Hồ sơ shop']);
    expect(ownerOnlyCalls).toEqual([]);
  });

  it('danh sách shop lỗi → menu báo lỗi + Thử lại, nội dung màn vẫn hiện', async () => {
    signIn([shop('shop-1', 'Spa ABC')]);
    let broken = true;
    server.use(
      http.get('*/api/shops', () =>
        broken ? HttpResponse.json({ status: 500 }, { status: 500 }) : HttpResponse.json([shop('shop-1', 'Spa ABC')]),
      ),
    );
    renderApp('/shops/shop-1');
    const nav = await sidebar();
    const retry = await within(nav).findByRole('button', { name: 'Thử lại' });
    expect(await screen.findByLabelText('Tên shop')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Hồ sơ shop' })).toBeInTheDocument();

    broken = false;
    fireEvent.click(retry);
    expect(await within(nav).findByRole('link', { name: 'Trang' })).toBeInTheDocument();
  });

  it('ngoài một shop (danh sách, tạo shop) thì không có menu trái', async () => {
    signIn([shop('shop-1', 'Spa ABC')]);
    renderApp('/shops');
    await screen.findByText('Spa ABC');
    expect(screen.queryByRole('navigation', { name: 'Menu shop' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tài khoản' })).toBeInTheDocument();
  });
});

describe('Khung quản trị — chuyển shop', () => {
  it('chọn shop khác → sang hồ sơ shop đó', async () => {
    signIn([shop('shop-1', 'Spa ABC'), shop('shop-2', 'Nail Mộc')]);
    const { router } = renderApp('/shops/shop-1/services');
    const nav = await sidebar();
    // Radix mở menu bằng pointerdown/phím, không phải click.
    fireEvent.keyDown(await within(nav).findByRole('button', { name: /Spa ABC/ }), { key: 'Enter' });
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Nail Mộc' }));

    await waitFor(() => { expect(router.state.location.pathname).toBe('/shops/shop-2'); });
    expect(await within(await sidebar()).findByRole('button', { name: /Nail Mộc/ })).toBeInTheDocument();
  });
});

describe('Khung quản trị — chuyển shop không mang dữ liệu shop cũ theo', () => {
  it('shop-1 → shop-2 → lại shop-1 (đã có trong cache): form là của shop-1', async () => {
    signIn([shop('shop-1', 'Spa ABC'), shop('shop-2', 'Nail Mộc')]);
    const { router } = renderApp('/shops/shop-1');
    const name = async (value: string) => {
      await waitFor(() => { expect(screen.getByLabelText('Tên shop')).toHaveValue(value); });
    };
    await name('Spa ABC');
    await act(() => router.navigate({ to: '/shops/$shopId', params: { shopId: 'shop-2' } }));
    await name('Nail Mộc');
    await act(() => router.navigate({ to: '/shops/$shopId', params: { shopId: 'shop-1' } }));
    await name('Spa ABC');
  });
});

describe('Khung quản trị — màn hẹp', () => {
  it('"Mở menu" mở ngăn kéo; chọn một mục thì sang màn đó và ngăn kéo đóng', async () => {
    signIn([shop('shop-1', 'Spa ABC')]);
    const { router } = renderApp('/shops/shop-1');
    await sidebar();
    fireEvent.click(screen.getByRole('button', { name: 'Mở menu' }));

    const drawer = await screen.findByRole('dialog', { name: 'Menu shop' });
    fireEvent.click(await within(drawer).findByRole('link', { name: 'Dịch vụ' }));

    await waitFor(() => { expect(router.state.location.pathname).toBe('/shops/shop-1/services'); });
    await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });
  });
});

describe('Khung quản trị — link "Mở site"', () => {
  const published = { id: 'w-1', status: 'Published', currentPublicationId: 'pub-1' };

  it('site đã xuất bản → có link tới site ở mọi màn của shop', async () => {
    vi.stubEnv('VITE_SHOP_SITE_ORIGIN_TEMPLATE', 'http://{slug}.vsite.test');
    signIn([shop('shop-1', 'Spa ABC')]);
    server.use(http.get('*/api/shops/:shopId/website', () => HttpResponse.json(published)));
    renderApp('/shops/shop-1/services');
    expect(await screen.findByRole('link', { name: 'Mở site' })).toHaveAttribute('href', 'http://shop-1.vsite.test');
  });

  it('shop chỉ liên kết ngoài → không hỏi website, không có link', async () => {
    vi.stubEnv('VITE_SHOP_SITE_ORIGIN_TEMPLATE', 'http://{slug}.vsite.test');
    const { ownerOnlyCalls } = signIn([shop('shop-1', 'Spa ABC', 'Owner', { kind: 'ExternalOnly' })]);
    renderApp('/shops/shop-1');
    await within(await sidebar()).findByRole('link', { name: 'Trang' });
    await screen.findByLabelText('Tên shop');
    expect(ownerOnlyCalls).toEqual([]);
    expect(screen.queryByRole('link', { name: 'Mở site' })).not.toBeInTheDocument();
  });
});

describe('Khung quản trị — editor toàn màn hình', () => {
  it('route editor không có menu trái và thanh trên', async () => {
    const { router } = openFixture(validHome);
    await screen.findByText('Chào mừng');
    expect(router.state.location.pathname).toBe(EDITOR_PATH);
    expect(screen.queryByRole('navigation', { name: 'Menu shop' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tài khoản' })).not.toBeInTheDocument();
  });
});
