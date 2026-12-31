import { useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@vsite/ui';
import { Plus } from 'lucide-react';
import { getErrorCode } from '@vsite/shared';
import {
  getGetOwnerServiceBindingDataQueryKey,
  getListPagesQueryKey,
  getListServicesQueryKey,
  PageKind,
  useDeletePage,
  useGetPageReferences,
  useListPages,
  type PageDto,
} from '@vsite/api-sdk';
import { getErrorMessage } from '../../lib/error-messages';
import { PageFormDialog } from './page-form-dialog';

function kindLabel(page: PageDto): string {
  if (page.isHomePage) return 'Trang chủ';
  if (page.kind === PageKind.System) return 'Trang hệ thống';
  return 'Trang nội dung';
}

/** `slug` rỗng = trang chủ, `null` = NotFound (không có URL riêng). */
function slugLabel(page: PageDto): string {
  if (page.slug === null) return '(không có đường dẫn)';
  return `/${page.slug}`;
}

type FormState = { type: 'create' } | { type: 'edit'; page: PageDto } | null;

/** Danh sách trang (Flow 2): tạo, sửa metadata, xoá. Không phân trang; sắp theo `sortOrder` (chỉ đọc). */
export function PageList({
  shopId,
  renderOpenEditor,
}: {
  shopId: string;
  /** Liên kết mở editor cho một trang — do nơi gọi cấp (cần router), để bảng này test được độc lập. */
  renderOpenEditor?: (page: PageDto) => ReactNode;
}) {
  const queryClient = useQueryClient();
  const pagesQuery = useListPages(shopId);
  const [form, setForm] = useState<FormState>(null);
  const [pendingDelete, setPendingDelete] = useState<PageDto | null>(null);

  const deleteMutation = useDeletePage({
    mutation: {
      onSuccess: () => {
        setPendingDelete(null);
        void queryClient.invalidateQueries({ queryKey: getListPagesQueryKey(shopId) });
        // BE tự đặt `detailPageId` của dịch vụ trỏ tới trang vừa xoá về null (CATALOG-001 F6) ⇒ làm mới danh sách dịch vụ + dữ liệu bind.
        void queryClient.invalidateQueries({ queryKey: getListServicesQueryKey(shopId) });
        void queryClient.invalidateQueries({ queryKey: getGetOwnerServiceBindingDataQueryKey(shopId) });
      },
    },
  });

  if (pagesQuery.isPending) return <p className="text-muted-foreground">Đang tải danh sách trang...</p>;

  if (pagesQuery.isError) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-destructive">
          {getErrorMessage(getErrorCode(pagesQuery.error))}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => void pagesQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  const pages = [...pagesQuery.data].sort((a, b) => a.sortOrder - b.sortOrder);
  const hasContentPage = pages.some((p) => p.kind === PageKind.Composable && !p.isHomePage);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">Trang</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setForm({ type: 'create' });
          }}
        >
          <Plus aria-hidden="true" />
          Tạo trang
        </Button>
      </div>

      {!hasContentPage && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          Chưa có trang nội dung nào ngoài trang chủ. Tạo thêm trang (vd. Dịch vụ, Giới thiệu) để khách xem.
        </p>
      )}

      {pendingDelete && (
        <div role="alertdialog" className="space-y-2 rounded border border-destructive/50 bg-destructive/10 p-3">
          <p className="text-sm">{`Xoá trang "${pendingDelete.title}"? Nội dung bản nháp của trang cũng sẽ mất.`}</p>
          <PageReferencesWarning shopId={shopId} pageId={pendingDelete.id} />
          {deleteMutation.isError && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(getErrorCode(deleteMutation.error))}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                deleteMutation.reset();
                setPendingDelete(null);
              }}
            >
              Huỷ
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleteMutation.isPending}
              onClick={() => {
                deleteMutation.mutate({ shopId, pageId: pendingDelete.id });
              }}
            >
              {deleteMutation.isPending ? 'Đang xoá...' : 'Xoá trang'}
            </Button>
          </div>
        </div>
      )}

      <ul aria-label="Danh sách trang" className="divide-y divide-border rounded-xl border border-border bg-background">
        {pages.map((page) => (
          <li key={page.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-foreground">{page.title}</p>
                {!page.isEnabled && <Badge>Đang tắt</Badge>}
                {page.isDirty && <Badge tone="warning">Có thay đổi chưa xuất bản</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">
                {slugLabel(page)} · {kindLabel(page)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {renderOpenEditor?.(page)}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setForm({ type: 'edit', page });
                }}
              >
                Sửa
              </Button>
              {/* `deletable = false` với trang chủ và System page — ẩn nút thay vì chờ 409 PAGE_NOT_DELETABLE. */}
              {page.deletable && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    deleteMutation.reset();
                    setPendingDelete(page);
                  }}
                >
                  Xoá
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {form && (
        <PageFormDialog
          key={form.type === 'edit' ? form.page.id : 'create'}
          shopId={shopId}
          page={form.type === 'edit' ? form.page : undefined}
          open
          onClose={() => {
            setForm(null);
          }}
        />
      )}
    </div>
  );
}

/**
 * Cảnh báo trước khi xoá trang (CATALOG-001 F6): liệt kê dịch vụ đang dùng trang này làm trang chi tiết. Chỉ cảnh báo,
 * KHÔNG chặn xoá — lỗi tải tham chiếu cũng không chặn (BE đã tự gỡ liên kết sau khi xoá).
 */
function PageReferencesWarning({ shopId, pageId }: { shopId: string; pageId: string }) {
  const query = useGetPageReferences(shopId, pageId);
  if (query.isPending) return <p className="text-xs text-muted-foreground">Đang kiểm tra nơi trang này được dùng...</p>;
  if (query.isError) {
    return <p className="text-xs text-muted-foreground">Không kiểm tra được nơi trang này được dùng.</p>;
  }
  // Hiện chỉ có kind `Service`; contract thêm kind mới thì cần quyết định cách hiển thị riêng.
  const services = query.data.references;
  if (services.length === 0) return null;
  return (
    <div role="status" className="space-y-1 text-sm">
      <p>{`${String(services.length)} dịch vụ đang dùng trang này làm trang chi tiết; sau khi xoá, các dịch vụ đó sẽ không còn liên kết:`}</p>
      <ul className="list-disc pl-5">
        {services.map((r) => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </div>
  );
}
