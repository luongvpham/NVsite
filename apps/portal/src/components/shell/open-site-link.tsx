import { ExternalLink } from 'lucide-react';
import { ShopKind, useGetWebsite, useListShops } from '@vsite/api-sdk';
import { buttonVariants, cn } from '@vsite/ui';
import { isShopOwner } from '../../lib/shop-role';
import { shopSiteUrl } from '../../lib/site-url';

/**
 * Link "Mở site" ở thanh trên. Chỉ hỏi website khi chắc chắn được phép và có nghĩa: Owner (#100), shop có website trên vsite,
 * đã cấu hình origin. Chưa xuất bản, chưa có website hay lỗi tải ⇒ không hiện gì (màn Website tự nói rõ trạng thái).
 */
export function OpenSiteLink({ shopId }: { shopId: string }) {
  const { data: shops } = useListShops();
  const shop = shops?.find((s) => s.id === shopId);
  const siteUrl = shop ? shopSiteUrl(shop.slug) : null;
  const enabled = isShopOwner(shops, shopId) && shop?.kind === ShopKind.Hosted && siteUrl !== null;
  const { data: website } = useGetWebsite(shopId, { query: { enabled, retry: false } });

  if (!enabled || !website?.currentPublicationId) return null;
  return (
    <a
      href={siteUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Mở site"
      className={cn(buttonVariants({ variant: 'outline' }), 'max-sm:w-10 max-sm:px-0')}
    >
      <ExternalLink aria-hidden="true" />
      <span className="max-sm:hidden">Mở site</span>
    </a>
  );
}
