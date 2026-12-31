import { useMemo, useState } from 'react';
import { useGetNavigation, useGetShop, useGetWebsite, useListPages } from '@vsite/api-sdk';
import {
  createResolveUrl,
  resolveNavigation,
  type NavigationInputItem,
  type SitePageRef,
  type SiteUrlOptions,
} from '@vsite/builder-components';
import type { SiteLayoutProps } from '@vsite/builder-renderer';

/** G5 — chuỗi ảo, không phải route thật của Portal: link trong khung website không đổi URL trình duyệt. */
export const PREVIEW_BASE = '/__preview';

/** DTO nháp dùng `null` cho label/url; `NavigationInputItem` dùng thiếu-field. */
interface DraftNavItem {
  key: string;
  label: string | null;
  url: string | null;
  hidden: boolean;
  children?: readonly DraftNavItem[];
}
function toInput(item: DraftNavItem): NavigationInputItem {
  return {
    key: item.key,
    label: item.label,
    ...(item.url !== null && { url: item.url }),
    hidden: item.hidden,
    children: (item.children ?? []).map(toInput),
  };
}

/** Phần khung (header/footer) của website: đủ props cho `SiteLayout`, trừ nội dung trang. */
export type SiteChrome = Omit<SiteLayoutProps, 'children'>;

/**
 * Dữ liệu dựng khung website nháp (tên shop, logo, menu, danh sách trang) — dùng chung cho "Xem trước" và canvas editor.
 * `chrome` là `null` khi chưa tải xong hoặc lỗi. Menu chỉ trang trí khung: lỗi/chưa tải ⇒ không có menu, không chặn.
 */
export function useSiteChrome(shopId: string) {
  const websiteQuery = useGetWebsite(shopId, { query: { retry: false, staleTime: 0 } });
  const pagesQuery = useListPages(shopId, { query: { retry: false, staleTime: 0 } });
  const shopQuery = useGetShop(shopId);
  const navigationQuery = useGetNavigation(shopId, { query: { retry: false, staleTime: 0 } });
  // Năm © tính một lần ở client (G6) — không đọc đồng hồ trong lúc render renderer.
  const [year] = useState(() => new Date().getFullYear());

  const pages = pagesQuery.data;
  const website = websiteQuery.data;
  const shop = shopQuery.data;
  const refs = useMemo<SitePageRef[]>(
    () => (pages ?? []).map((p) => ({ id: p.id, slug: p.slug, systemType: p.systemType, isEnabled: p.isEnabled })),
    [pages],
  );
  const urlOptions = useMemo<SiteUrlOptions | null>(
    () =>
      website
        ? { basePath: PREVIEW_BASE, locale: website.defaultLocale, defaultLocale: website.defaultLocale, pages: refs }
        : null,
    [website, refs],
  );
  // R-c: menu nháp (có `hidden`) + chỉ trang đang BẬT ⇒ mục ẩn / mục trỏ trang tắt bị bỏ y như site thật.
  const navItems = navigationQuery.data?.items;
  const menuItems = useMemo(
    () =>
      urlOptions && navItems
        ? resolveNavigation(
            navItems.map(toInput),
            (pages ?? []).filter((p) => p.isEnabled),
            createResolveUrl(urlOptions),
          )
        : [],
    [urlOptions, navItems, pages],
  );

  const chrome = useMemo<SiteChrome | null>(() => {
    if (!shop || !pages || !urlOptions) return null;
    const homeId = pages.find((p) => p.isHomePage)?.id ?? website?.homePageId;
    const homeHref = homeId ? createResolveUrl(urlOptions)({ kind: 'page', pageId: homeId }) : '#';
    return { shop: { name: shop.name, logoUrl: shop.logoUrl }, homeHref, year, menuItems };
  }, [shop, pages, urlOptions, website, year, menuItems]);

  return {
    chrome,
    pages,
    urlOptions,
    error: websiteQuery.error ?? pagesQuery.error ?? shopQuery.error,
    refetch: () => {
      void websiteQuery.refetch();
      void pagesQuery.refetch();
      void shopQuery.refetch();
    },
  };
}
