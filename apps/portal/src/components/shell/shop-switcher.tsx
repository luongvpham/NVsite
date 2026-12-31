import { Link } from '@tanstack/react-router';
import { Check, ChevronsUpDown, LayoutGrid } from 'lucide-react';
import type { ShopSummaryDto } from '@vsite/api-sdk';
import { Menu, MenuItem, MenuSeparator } from '@vsite/ui';
import { ShopLogo } from './shop-logo';

/** Ô chuyển shop ở đầu menu trái. Đổi shop luôn về Hồ sơ shop — màn duy nhất mọi vai trò đều mở được. */
export function ShopSwitcher({
  shops,
  shopId,
  onNavigate,
}: {
  shops: ShopSummaryDto[];
  shopId: string;
  onNavigate?: () => void;
}) {
  const current = shops.find((shop) => shop.id === shopId);

  return (
    <Menu
      matchTriggerWidth
      trigger={
        <button
          type="button"
          className="flex h-14 w-full items-center gap-2.5 rounded-lg border border-border bg-background px-2.5 text-left text-sm font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
        >
          {current && (
            <ShopLogo
              name={current.name}
              logoUrl={current.logoUrl}
              decorative
              className="size-9 text-sm"
            />
          )}
          <span className="min-w-0 flex-1 truncate">{current?.name ?? 'Chọn shop'}</span>
          <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </button>
      }
    >
      {shops.map((shop) => (
        <MenuItem key={shop.id} asChild>
          <Link to="/shops/$shopId" params={{ shopId: shop.id }} onClick={onNavigate}>
            <span className="min-w-0 flex-1 truncate">{shop.name}</span>
            {shop.id === shopId && <Check aria-hidden="true" />}
          </Link>
        </MenuItem>
      ))}
      <MenuSeparator />
      <MenuItem asChild>
        <Link to="/shops" onClick={onNavigate}>
          <LayoutGrid aria-hidden="true" />
          Tất cả shop
        </Link>
      </MenuItem>
    </Menu>
  );
}
