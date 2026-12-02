import { createResolveUrl, RenderContextProvider, resolveNavigation } from '@vsite/builder-components';
import { decorateWithAnchor, RenderTree, SiteLayout, useAnchorScroll, type PageRoot } from '@vsite/builder-renderer';
import { themeStyle } from '@vsite/theme-engine';
import { selectPage } from '../lib/select-page';
import type { SiteLoaderData } from '../server/load-site-core';
import { NotFoundPage } from './not-found-page';

/**
 * Render snapshot đã publish bằng `builder-renderer` (WEBSITE-005 T5, #103). Cùng cấu trúc preview của Portal:
 * theme → SiteLayout → RenderContextProvider → RenderTree. Isomorphic (#23): không window/document/Date —
 * năm © từ loader data. Chọn trang bằng `selectPage` (cùng hàm loader dùng để đặt status 404).
 */
export type SiteViewData = Extract<SiteLoaderData, { kind: 'site' }>;

export function SiteView({ data }: Readonly<{ data: SiteViewData }>) {
  useAnchorScroll(); // anchor #nodeId: cuộn tới wrapper `display: contents` sau hydrate / hashchange
  const { snapshot, shop, year, path, bindingData } = data;
  const selection = selectPage(snapshot, path);

  // Shop không có trang NotFound (hiếm: BE seed sẵn) → trang 404 chung của hệ thống (G4).
  if (!selection.page) return <NotFoundPage />;

  const pages = snapshot.pages.map((p) => ({ id: p.id, slug: p.slug, systemType: p.systemType, isEnabled: true }));
  // Một `resolveUrl` cho cả menu và cây trang (#103); menu chỉ đọc snapshot đã publish (không draft).
  const resolveUrl = createResolveUrl({
    basePath: '',
    locale: snapshot.defaultLocale,
    defaultLocale: snapshot.defaultLocale,
    pages,
  });
  const menuItems = resolveNavigation(snapshot.navigation.items, snapshot.pages, resolveUrl);
  return (
    <div style={themeStyle(snapshot.theme.tokens)}>
      <SiteLayout shop={{ name: shop.name, logoUrl: shop.logoUrl }} homeHref="/" year={year} menuItems={menuItems}>
        <RenderContextProvider value={{ mediaMap: snapshot.media, bindingData }}>
          <RenderTree
            tree={selection.page.tree as unknown as PageRoot}
            basePath=""
            locale={snapshot.defaultLocale}
            defaultLocale={snapshot.defaultLocale}
            pages={pages}
            decorateNode={decorateWithAnchor}
          />
        </RenderContextProvider>
      </SiteLayout>
    </div>
  );
}
