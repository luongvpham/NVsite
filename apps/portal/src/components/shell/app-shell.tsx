import { type ReactNode, useState } from 'react';
import { Link, useMatches, useParams } from '@tanstack/react-router';
import { ChevronRight, Menu as MenuIcon } from 'lucide-react';
import { Button, Sheet } from '@vsite/ui';
import { AccountMenu } from './account-menu';
import { OpenSiteLink } from './open-site-link';
import { SHOP_NAV_LABEL, ShopSidebar } from './shop-sidebar';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** Màn tự chiếm cả cửa sổ (editor): khung bỏ hết menu trái và thanh trên. */
    fullscreen?: boolean;
    /** Đường dẫn hiện ở thanh trên, từ ngoài vào trong; phần tử cuối là màn hiện tại. */
    crumbs?: string[];
  }
}

/** Khung chung sau đăng nhập. Trong một shop: menu trái + thanh trên; ngoài shop: chỉ thanh trên. */
export function AppShell({ children }: { children: ReactNode }) {
  const staticData = useMatches({ select: (matches) => matches.at(-1)?.staticData });
  const { shopId } = useParams({ strict: false });

  if (staticData?.fullscreen) return <div className="min-h-dvh bg-background">{children}</div>;
  if (!shopId) {
    return (
      <div className="min-h-dvh">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-8">
          <Link to="/shops" className="text-lg font-bold text-primary">
            vsite
          </Link>
          <AccountMenu />
        </header>
        {children}
      </div>
    );
  }
  return (
    <ShopFrame shopId={shopId} crumbs={staticData?.crumbs ?? []}>
      {children}
    </ShopFrame>
  );
}

function ShopFrame({
  shopId,
  crumbs,
  children,
}: {
  shopId: string;
  crumbs: string[];
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-62 shrink-0 overflow-y-auto border-r border-border bg-background lg:block">
        <ShopSidebar shopId={shopId} />
      </aside>
      <Sheet open={drawerOpen} onClose={closeDrawer} title={SHOP_NAV_LABEL} className="pt-10">
        <ShopSidebar shopId={shopId} onNavigate={closeDrawer} />
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-8">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Mở menu"
            className="size-11 lg:hidden [&_svg]:size-5"
            onClick={() => {
              setDrawerOpen(true);
            }}
          >
            <MenuIcon aria-hidden="true" />
          </Button>
          <Breadcrumbs crumbs={crumbs} />
          <OpenSiteLink shopId={shopId} />
          <AccountMenu />
        </header>
        {children}
      </div>
    </div>
  );
}

/** Chỉ để định hướng, không phải link: menu trái đã dẫn tới mọi màn cùng cấp. */
function Breadcrumbs({ crumbs }: { crumbs: string[] }) {
  return (
    <ol aria-label="Vị trí hiện tại" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <li
            key={crumb}
            className={
              isLast
                ? 'truncate font-semibold'
                : 'flex shrink-0 items-center gap-1.5 text-muted-foreground max-sm:hidden'
            }
          >
            {crumb}
            {!isLast && <ChevronRight aria-hidden="true" className="size-4" />}
          </li>
        );
      })}
    </ol>
  );
}
