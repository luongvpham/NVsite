import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Globe } from 'lucide-react';
import { Button, buttonVariants, Card, EmptyState, cn } from '@vsite/ui';
import { getErrorCode } from '@vsite/shared';
import {
  getGetWebsiteQueryKey,
  getListPagesQueryKey,
  useCreateWebsite,
  useGetShop,
  useGetWebsite,
  useListPublications,
  WebsiteStatus,
  type WebsiteDto,
} from '@vsite/api-sdk';
import { useMenuDirty } from '../../hooks/use-menu-dirty';
import { useIsRollingBack } from '../../hooks/use-publication-mutations';
import { getErrorMessage } from '../../lib/error-messages';
import { shopSiteUrl } from '../../lib/site-url';
import { PageList } from './page-list';
import { PublishDialog } from './publish-dialog';

/**
 * Màn tổng quan Website (Flow 1). Chưa có website = `getWebsite` 404 `WEBSITE_NOT_FOUND` — **không**
 * dùng `listPages` để phát hiện (chưa có website nó trả `200 []`, brief "Tạo website").
 */
export function WebsiteOverview({ shopId }: { shopId: string }) {
  // 404 là trạng thái bình thường (chưa tạo) — không retry.
  const websiteQuery = useGetWebsite(shopId, { query: { retry: false } });

  if (websiteQuery.isPending) return <p className="text-muted-foreground">Đang tải website...</p>;

  if (websiteQuery.isError) {
    const code = getErrorCode(websiteQuery.error);
    if (code === 'WEBSITE_NOT_FOUND') return <CreateWebsitePanel shopId={shopId} />;
    return (
      <div className="space-y-3">
        <p role="alert" className="text-destructive">
          {getErrorMessage(code)}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => void websiteQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PublishStatus shopId={shopId} website={websiteQuery.data} />
      <PageList
        shopId={shopId}
        renderOpenEditor={(page) => (
          <Link
            to="/shops/$shopId/website/pages/$pageId"
            params={{ shopId, pageId: page.id }}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Soạn nội dung
          </Link>
        )}
      />
    </div>
  );
}

/** Khối trạng thái xuất bản: nhãn, nút Xuất bản (dialog F3), còn link "Mở site" nằm ở thanh trên (`OpenSiteLink`). */
function PublishStatus({ shopId, website }: { shopId: string; website: WebsiteDto }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const shopQuery = useGetShop(shopId);
  const publicationsQuery = useListPublications(shopId);
  const isRollingBack = useIsRollingBack(); // R6 chéo
  const menuDirty = useMenuDirty(shopId);

  const hasPublication = website.currentPublicationId !== null;
  const siteUrl = shopQuery.data ? shopSiteUrl(shopQuery.data.slug) : null;
  const currentVersion = publicationsQuery.data?.find((p) => p.id === website.currentPublicationId)?.version;

  let label: string;
  let dotColor = 'bg-muted-foreground';
  if (website.status === WebsiteStatus.Suspended) {
    // R8: vẫn xuất bản được, nhưng phải nói rõ site công khai đang không hiển thị.
    label = 'Đang bị đình chỉ — site công khai không hiển thị nội dung';
    dotColor = 'bg-destructive';
  } else if (website.status === WebsiteStatus.Published && hasPublication) {
    label = currentVersion === undefined ? 'Đã xuất bản' : `Đang chạy bản v${String(currentVersion)}`;
    dotColor = 'bg-success';
  } else {
    label = 'Chưa xuất bản';
  }

  return (
    <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
      <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', dotColor)} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-foreground">{label}</p>
        {menuDirty && <p className="text-sm text-muted-foreground">Menu có thay đổi chưa publish</p>}
      </div>
      <Button
        type="button"
        disabled={isRollingBack}
        onClick={() => {
          setDialogOpen(true);
        }}
      >
        Xuất bản
      </Button>
      <PublishDialog
        shopId={shopId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        // Dialog chỉ hiện link ở trạng thái thành công ⇒ truyền bất kể hasPublication: lần xuất bản đầu có
        // "Mở site" ngay, không chờ getWebsite refetch (S6).
        siteUrl={siteUrl}
      />
    </Card>
  );
}

function CreateWebsitePanel({ shopId }: { shopId: string }) {
  const queryClient = useQueryClient();

  const refreshWebsite = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getGetWebsiteQueryKey(shopId) }),
      queryClient.invalidateQueries({ queryKey: getListPagesQueryKey(shopId) }),
    ]);

  const createMutation = useCreateWebsite({
    mutation: {
      onSuccess: () => refreshWebsite(),
      onError: (error) => {
        // Tab khác vừa tạo → coi như đã có, tải lại thay vì báo lỗi.
        if (getErrorCode(error) === 'WEBSITE_ALREADY_EXISTS') void refreshWebsite();
      },
    },
  });

  const errorCode = createMutation.isError ? getErrorCode(createMutation.error) : undefined;
  const showError = createMutation.isError && errorCode !== 'WEBSITE_ALREADY_EXISTS';

  return (
    <EmptyState
      icon={<Globe />}
      title="Shop này chưa có website."
      description="Tạo website để có trang chủ, trang Liên hệ và trang Không tìm thấy dựng sẵn, rồi bắt đầu thêm nội dung."
      action={
        <div className="space-y-3">
          {showError && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(errorCode)}
            </p>
          )}
          <Button
            type="button"
            disabled={createMutation.isPending}
            onClick={() => {
              createMutation.mutate({ shopId });
            }}
          >
            {createMutation.isPending ? 'Đang tạo...' : 'Tạo website'}
          </Button>
        </div>
      }
    />
  );
}
