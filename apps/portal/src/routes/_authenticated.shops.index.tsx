import { createFileRoute, Link } from '@tanstack/react-router';
import { ChevronRight, Plus, Store } from 'lucide-react';
import { ShopStatus, useListShops } from '@vsite/api-sdk';
import { getErrorCode } from '@vsite/shared';
import { Badge, buttonVariants, cardClass, cn, EmptyState } from '@vsite/ui';
import { PageLayout } from '../components/shell/page-layout';
import { ShopLogo } from '../components/shell/shop-logo';
import { getErrorMessage } from '../lib/error-messages';

export const Route = createFileRoute('/_authenticated/shops/')({
  component: ShopListPage,
});

const KIND_LABEL: Record<string, string> = {
  Hosted: 'Website trên vsite',
  ExternalOnly: 'Chỉ liên kết ngoài',
};

const STATUS_LABEL: Record<string, string> = {
  Draft: 'Nháp',
  Active: 'Đang hoạt động',
  Suspended: 'Tạm ngưng',
  Closed: 'Đã đóng',
};

/** `roleCode` là chuỗi tự do trong contract — mã lạ thì hiện nguyên. */
const ROLE_LABEL: Record<string, string> = {
  Owner: 'Chủ shop',
  Manager: 'Quản lý',
};

function ShopListPage() {
  const shopsQuery = useListShops();

  return (
    <PageLayout
      title="Shop của tôi"
      width="list"
      actions={
        <Link to="/shops/new" className={buttonVariants()}>
          <Plus aria-hidden="true" />
          Tạo shop
        </Link>
      }
    >
      {shopsQuery.isPending && <p className="text-muted-foreground">Đang tải...</p>}

      {shopsQuery.isError && (
        <p className="text-destructive" role="alert">
          {getErrorMessage(getErrorCode(shopsQuery.error))}
        </p>
      )}

      {shopsQuery.isSuccess && shopsQuery.data.length === 0 && (
        <EmptyState icon={<Store />} title="Bạn chưa có shop nào. Tạo shop đầu tiên để bắt đầu." />
      )}

      {shopsQuery.isSuccess && shopsQuery.data.length > 0 && (
        <ul className={cn(cardClass, 'divide-y divide-border overflow-hidden')}>
          {shopsQuery.data.map((shop) => (
            <li key={shop.id}>
              <Link
                to="/shops/$shopId"
                params={{ shopId: shop.id }}
                className="flex items-center gap-4 px-4 py-4 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-5"
              >
                <ShopLogo name={shop.name} logoUrl={shop.logoUrl} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">{shop.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {shop.slug}
                    <span className="max-sm:hidden"> · {KIND_LABEL[shop.kind] ?? shop.kind}</span>
                  </p>
                </div>
                <span className="text-sm text-muted-foreground max-sm:hidden">{ROLE_LABEL[shop.roleCode] ?? shop.roleCode}</span>
                <Badge tone={shop.status === ShopStatus.Active ? 'success' : 'neutral'}>
                  {STATUS_LABEL[shop.status] ?? shop.status}
                </Badge>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground max-sm:hidden" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageLayout>
  );
}
