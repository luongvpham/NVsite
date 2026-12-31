import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { FileText, History, ListTree, Sparkles, Store } from 'lucide-react';
import { useListShops } from '@vsite/api-sdk';
import { getErrorCode } from '@vsite/shared';
import { Button } from '@vsite/ui';
import { getErrorMessage } from '../../lib/error-messages';
import { isShopOwner } from '../../lib/shop-role';
import { ShopSwitcher } from './shop-switcher';

export const SHOP_NAV_LABEL = 'Menu shop';

/**
 * Menu trái trong một shop. Mục Website + Dịch vụ chỉ hiện khi đã biết chắc là Owner (#100): đang tải hoặc lỗi thì chưa
 * hiện, còn "Hồ sơ shop" luôn mở được.
 */
export function ShopSidebar({ shopId, onNavigate }: { shopId: string; onNavigate?: () => void }) {
  const shopsQuery = useListShops();
  const isOwner = isShopOwner(shopsQuery.data, shopId);
  const params = { shopId };

  return (
    <nav aria-label={SHOP_NAV_LABEL} className="flex flex-col gap-5 p-3 pt-4">
      {shopsQuery.isPending && (
        <div aria-hidden="true" className="h-14 animate-pulse rounded-lg bg-muted" />
      )}
      {shopsQuery.isError && (
        <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
          <p role="alert" className="text-destructive">
            {getErrorMessage(getErrorCode(shopsQuery.error))}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void shopsQuery.refetch()}
          >
            Thử lại
          </Button>
        </div>
      )}
      {shopsQuery.isSuccess && (
        <ShopSwitcher shops={shopsQuery.data} shopId={shopId} onNavigate={onNavigate} />
      )}

      {isOwner && (
        <NavGroup title="Website">
          <NavItem
            to="/shops/$shopId/website"
            params={params}
            icon={<FileText />}
            onClick={onNavigate}
          >
            Trang
          </NavItem>
          <NavItem
            to="/shops/$shopId/website/menu"
            params={params}
            icon={<ListTree />}
            onClick={onNavigate}
          >
            Menu
          </NavItem>
          <NavItem
            to="/shops/$shopId/website/history"
            params={params}
            icon={<History />}
            onClick={onNavigate}
          >
            Lịch sử xuất bản
          </NavItem>
        </NavGroup>
      )}

      <NavGroup title="Cửa hàng">
        {isOwner && (
          <NavItem
            to="/shops/$shopId/services"
            params={params}
            icon={<Sparkles />}
            onClick={onNavigate}
          >
            Dịch vụ
          </NavItem>
        )}
        <NavItem to="/shops/$shopId" params={params} icon={<Store />} onClick={onNavigate}>
          Hồ sơ shop
        </NavItem>
      </NavGroup>
    </nav>
  );
}

function NavGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="px-3 pb-1.5 text-xs font-semibold text-muted-foreground">{title}</p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

type ShopRoute =
  | '/shops/$shopId'
  | '/shops/$shopId/services'
  | '/shops/$shopId/website'
  | '/shops/$shopId/website/menu'
  | '/shops/$shopId/website/history';

function NavItem({
  to,
  params,
  icon,
  onClick,
  children,
}: {
  to: ShopRoute;
  params: { shopId: string };
  icon: ReactNode;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <li>
      {/* `exact`: "/shops/x" và "/shops/x/website" là tiền tố của các màn khác, không khớp chính xác thì sáng nhiều mục cùng lúc. */}
      <Link
        to={to}
        params={params}
        activeOptions={{ exact: true }}
        onClick={onClick}
        className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary [&_svg]:size-[18px] [&_svg]:shrink-0"
        activeProps={{ className: 'bg-accent font-semibold text-accent-foreground' }}
        inactiveProps={{ className: 'font-medium text-foreground hover:bg-muted' }}
      >
        <span aria-hidden="true">{icon}</span>
        {children}
      </Link>
    </li>
  );
}
