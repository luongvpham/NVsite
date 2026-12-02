import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { ServiceDto, ServiceGroupDto } from '@vsite/api-sdk';
import { server } from '../../test/msw-server';
import { renderWithQuery } from '../../test/render-with-query';
import { ServicesScreen } from './services-screen';

function group(over: Partial<ServiceGroupDto>): ServiceGroupDto {
  return {
    id: 1,
    name: 'Massage',
    slug: 'massage',
    description: null,
    image: null,
    sortOrder: 0,
    isVisible: true,
    serviceCount: 2,
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: null,
    ...over,
  };
}

function service(over: Partial<ServiceDto>): ServiceDto {
  return {
    id: 's-1',
    groupId: null,
    name: 'Massage đá nóng',
    slug: 'massage-da-nong',
    shortDescription: null,
    description: null,
    priceFrom: 300000,
    priceTo: 500000,
    priceNote: null,
    durationMinutes: 60,
    image: null,
    detailPageId: null,
    status: 'Active',
    isFeatured: false,
    sortOrder: 0,
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: null,
    ...over,
  };
}

const groups = [group({ id: 1, name: 'Massage', sortOrder: 0 }), group({ id: 2, name: 'Facial', slug: 'facial', sortOrder: 1, isVisible: false })];
const services = [
  service({ id: 's-1', name: 'Massage đá nóng', groupId: 1, sortOrder: 0 }),
  service({ id: 's-2', name: 'Gội đầu', slug: 'goi-dau', priceFrom: null, priceTo: null, durationMinutes: null, status: 'Draft', sortOrder: 1 }),
];

function mockLists(g: ServiceGroupDto[] = groups, s: ServiceDto[] = services) {
  server.use(
    http.get('*/api/shops/:shopId/service-groups', () => HttpResponse.json(g)),
    http.get('*/api/shops/:shopId/services', () => HttpResponse.json(s)),
    http.get('*/api/shops/:shopId/website/pages', () =>
      HttpResponse.json([
        { id: 'p-1', kind: 'Composable', systemType: null, slug: 'dich-vu', title: 'Trang dịch vụ', isEnabled: true, sortOrder: 0, isHomePage: false, isDirty: false, deletable: true, noIndex: false, seoTitle: null, seoDescription: null, ogImageId: null, updatedAt: '2026-11-01T00:00:00Z' },
        { id: 'p-2', kind: 'System', systemType: 'Contact', slug: 'lien-he', title: 'Liên hệ', isEnabled: true, sortOrder: 1, isHomePage: false, isDirty: false, deletable: false, noIndex: false, seoTitle: null, seoDescription: null, ogImageId: null, updatedAt: '2026-11-01T00:00:00Z' },
      ]),
    ),
  );
}

describe('ServicesScreen (CATALOG-001 F1)', () => {
  it('loading rồi hiện nhóm + dịch vụ (giá, thời lượng, trạng thái)', async () => {
    mockLists();
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    expect(screen.getByText(/Đang tải/)).toBeInTheDocument();

    const list = await screen.findByRole('list', { name: 'Danh sách dịch vụ' });
    expect(within(list).getByText('Massage đá nóng')).toBeInTheDocument();
    expect(within(list).getByText(/300\.000đ – 500\.000đ · 60 phút/)).toBeInTheDocument();
    expect(within(list).getByText('Nháp')).toBeInTheDocument();
    const groupList = screen.getByRole('list', { name: 'Danh sách nhóm' });
    expect(within(groupList).getByText(/Đang ẩn/)).toBeInTheDocument();
  });

  it('empty: chưa có nhóm/dịch vụ', async () => {
    mockLists([], []);
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    expect(await screen.findByText('Chưa có nhóm nào.')).toBeInTheDocument();
    expect(screen.getByText(/Chưa có dịch vụ nào/)).toBeInTheDocument();
  });

  it('error: báo lỗi + Thử lại', async () => {
    server.use(
      http.get('*/api/shops/:shopId/service-groups', () => HttpResponse.json({ error_code: 'CATALOG_OWNER_REQUIRED' }, { status: 403 })),
      http.get('*/api/shops/:shopId/services', () => HttpResponse.json([])),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Chỉ chủ shop (Owner)');
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
  });

  it('422 theo ô: slug trùng tô đúng ô slug, giá ngược tô ô priceTo, ghi nhận lỗi chung ở alert', async () => {
    mockLists();
    server.use(
      http.post('*/api/shops/:shopId/services', () =>
        HttpResponse.json(
          {
            error_code: 'VALIDATION_FAILED',
            params: {
              errors: [
                { path: '/slug', code: 'SERVICE_SLUG_TAKEN', message: 'x' },
                { path: '/priceTo', code: 'SERVICE_PRICE_RANGE_INVALID', message: 'y' },
              ],
            },
          },
          { status: 422 },
        ),
      ),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm dịch vụ' }));
    fireEvent.change(await screen.findByLabelText(/Tên dịch vụ/), { target: { value: 'Mới' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    expect(await screen.findByText('Đường dẫn này đã có dịch vụ khác dùng.')).toBeInTheDocument();
    expect(screen.getByText('Giá đến phải lớn hơn hoặc bằng giá từ.')).toBeInTheDocument();
  });

  it('trần 100 dịch vụ (path rỗng) hiện ở alert chung của form', async () => {
    mockLists();
    server.use(
      http.post('*/api/shops/:shopId/services', () =>
        HttpResponse.json(
          { error_code: 'VALIDATION_FAILED', params: { errors: [{ path: '', code: 'SERVICE_LIMIT_REACHED', message: 'x' }] } },
          { status: 422 },
        ),
      ),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm dịch vụ' }));
    fireEvent.change(await screen.findByLabelText(/Tên dịch vụ/), { target: { value: 'Mới' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
    expect(await screen.findByText(/giới hạn 100 dịch vụ/)).toBeInTheDocument();
  });

  it('tạo dịch vụ gửi status + giá số nguyên; slug trống ⇒ null', async () => {
    mockLists();
    let body: Record<string, unknown> | undefined;
    server.use(
      http.post('*/api/shops/:shopId/services', async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(service({ id: 's-9' }), { status: 201 });
      }),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm dịch vụ' }));
    fireEvent.change(await screen.findByLabelText(/Tên dịch vụ/), { target: { value: 'Facial' } });
    fireEvent.change(screen.getByLabelText('Giá từ (đ)'), { target: { value: '200000' } });
    fireEvent.change(screen.getByLabelText('Thời lượng (phút)'), { target: { value: '45' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(body).toBeDefined();
    });
    expect(body).toMatchObject({ name: 'Facial', status: 'Active', slug: null, priceFrom: 200000, priceTo: null, durationMinutes: 45, groupId: null, detailPageId: null, imageAssetId: null });
  });

  it('chặn giá không phải số nguyên ngay ở form (không gọi BE)', async () => {
    mockLists();
    let called = false;
    server.use(
      http.post('*/api/shops/:shopId/services', () => {
        called = true;
        return HttpResponse.json(service({}), { status: 201 });
      }),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm dịch vụ' }));
    fireEvent.change(await screen.findByLabelText(/Tên dịch vụ/), { target: { value: 'Facial' } });
    fireEvent.change(screen.getByLabelText('Giá từ (đ)'), { target: { value: '12.5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
    expect(await screen.findByText(/Giá từ phải là số nguyên/)).toBeInTheDocument();
    expect(called).toBe(false);
  });

  it('trang chi tiết chỉ liệt kê trang Composable', async () => {
    mockLists();
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm dịch vụ' }));
    const select = await screen.findByLabelText('Trang chi tiết');
    await waitFor(() => {
      expect(within(select).getByRole('option', { name: 'Trang dịch vụ' })).toBeInTheDocument();
    });
    expect(within(select).queryByRole('option', { name: 'Liên hệ' })).not.toBeInTheDocument();
  });

  it('xoá dịch vụ: cảnh báo khối đang dùng (nháp + đã xuất bản) nhưng vẫn cho xoá', async () => {
    mockLists();
    let deleted: string | readonly string[] | undefined;
    server.use(
      http.get('*/api/shops/:shopId/services/:id/usages', () =>
        HttpResponse.json([
          { pageId: 'p-1', pageTitle: 'Trang chủ', where: 'Draft' },
          { pageId: 'p-1', pageTitle: 'Trang chủ', where: 'Published' },
        ]),
      ),
      http.delete('*/api/shops/:shopId/services/:id', ({ params }) => {
        deleted = params.id;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    const list = await screen.findByRole('list', { name: 'Danh sách dịch vụ' });
    const row = within(list).getByText('Massage đá nóng').closest('li') as HTMLElement;
    fireEvent.click(within(row).getByRole('button', { name: 'Xoá' }));

    const confirm = await screen.findByRole('alertdialog', { name: /Xoá dịch vụ/ });
    expect(await within(confirm).findByText('(bản nháp)')).toBeInTheDocument();
    expect(within(confirm).getByText('(đã xuất bản)')).toBeInTheDocument();
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xoá dịch vụ' }));
    await waitFor(() => {
      expect(deleted).toBe('s-1');
    });
  });

  it('xoá nhóm: cảnh báo khối lọc theo nhóm (R12) + nói rõ dịch vụ về "không thuộc nhóm"', async () => {
    mockLists();
    server.use(
      http.get('*/api/shops/:shopId/service-groups/:id/usages', () =>
        HttpResponse.json([{ pageId: 'p-1', pageTitle: 'Bảng giá', where: 'Published' }]),
      ),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    const groupList = await screen.findByRole('list', { name: 'Danh sách nhóm' });
    const row = within(groupList).getByText('Massage').closest('li') as HTMLElement;
    fireEvent.click(within(row).getByRole('button', { name: 'Xoá' }));
    const confirm = await screen.findByRole('alertdialog', { name: /Xoá nhóm/ });
    expect(confirm).toHaveTextContent('không thuộc nhóm');
    expect(await within(confirm).findByText('Bảng giá')).toBeInTheDocument();
    expect(within(confirm).getByRole('button', { name: 'Xoá nhóm' })).toBeEnabled();
  });

  it('sắp xếp: gửi ĐÚNG mọi id theo thứ tự mới', async () => {
    mockLists();
    let sent: { ids: string[] } | undefined;
    server.use(
      http.put('*/api/shops/:shopId/services/order', async ({ request }) => {
        sent = (await request.json()) as { ids: string[] };
        return HttpResponse.json(services);
      }),
    );
    renderWithQuery(<ServicesScreen shopId="shop-1" />);
    const list = await screen.findByRole('list', { name: 'Danh sách dịch vụ' });
    fireEvent.click(within(list).getByRole('button', { name: 'Đưa dịch vụ Gội đầu lên' }));
    await waitFor(() => {
      expect(sent).toBeDefined();
    });
    expect(sent?.ids).toEqual(['s-2', 's-1']);
  });
});
