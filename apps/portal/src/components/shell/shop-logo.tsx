import { cn } from '@vsite/ui';

/** Logo shop, hoặc chữ cái đầu của tên khi chưa có logo. Trang trí — tên shop luôn đứng cạnh nên `alt` rỗng khi `decorative`. */
export function ShopLogo({
  name,
  logoUrl,
  className,
  decorative = false,
}: {
  name: string;
  logoUrl: string | null;
  className?: string;
  decorative?: boolean;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={decorative ? '' : name}
        className={cn(
          'size-12 shrink-0 rounded-lg border border-border bg-background object-contain',
          className,
        )}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      data-testid="shop-logo-fallback"
      className={cn(
        'flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent text-lg font-bold text-accent-foreground',
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
