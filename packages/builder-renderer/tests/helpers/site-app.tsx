import c1Blocks from '../../../builder-components/tests/fixtures/tree/valid-c1-blocks.json';
import emptyHome from '../../../builder-components/tests/fixtures/tree/valid-empty-home.json';
import home from '../../../builder-components/tests/fixtures/tree/valid-home.json';
import linkUrls from '../../../builder-components/tests/fixtures/tree/valid-link-urls.json';
import logoStrip from '../../../builder-components/tests/fixtures/tree/valid-logo-strip.json';
import richText from '../../../builder-components/tests/fixtures/tree/valid-richtext-reformatted.json';
import systemContact from '../../../builder-components/tests/fixtures/tree/valid-system-contact.json';
import type { ComponentNode, ServiceBindingData } from '@vsite/builder-components';
import { themeStyle } from '@vsite/theme-engine';
import { RenderContextProvider } from '../../src/context';
import { RenderTree, type PageRoot } from '../../src/renderTree';
import { SiteLayout, type SiteMenuItem } from '../../src/site-layout';

type TreeFixture = { tree?: ComponentNode | PageRoot };

/**
 * Fixture `valid-*.json` có `tree` (bỏ cặp stored/incoming của trang System). Liệt kê tay vì renderer không có
 * @types/node để glob thư mục — thêm fixture `valid-*` mới ở builder-components thì thêm một dòng ở đây.
 */
const fixtures: Record<string, TreeFixture> = {
  'valid-empty-home.json': emptyHome as TreeFixture,
  'valid-home.json': home as TreeFixture,
  'valid-link-urls.json': linkUrls as TreeFixture,
  'valid-richtext-reformatted.json': richText as TreeFixture,
  'valid-system-contact.json': systemContact as TreeFixture,
  'valid-c1-blocks.json': c1Blocks as TreeFixture,
  'valid-logo-strip.json': logoStrip as TreeFixture,
};

export function loadValidTrees(): { name: string; tree: ComponentNode | PageRoot }[] {
  return Object.entries(fixtures).flatMap(([name, json]) => (json.tree ? [{ name, tree: json.tree }] : []));
}

const pages = [
  { id: 'p-home', slug: '', systemType: null, isEnabled: true },
  { id: 'p-contact', slug: 'lien-he', systemType: 'Contact', isEnabled: true },
];

/** Đúng cấu trúc preview/8b: theme → SiteLayout → RenderTree. */
export const menuItems: SiteMenuItem[] = [
  {
    label: 'Dịch vụ',
    href: '/dich-vu',
    children: [{ label: 'Massage', href: '/massage', children: [{ label: 'Massage đá nóng', href: '/da-nong' }] }],
  },
  { label: 'Facebook', href: 'https://fb.com/spa', external: true },
];

/** Dữ liệu dịch vụ bind cho các cây fixture có ServiceGrid — khối rỗng thì site không render gì (#121). */
export const bindingData: ServiceBindingData = {
  groups: [],
  services: [
    {
      id: 'svc-1', groupId: null, name: 'Massage toàn thân', slug: 'massage', shortDescription: null, description: null,
      priceFrom: 300000, priceTo: 500000, priceNote: null, durationMinutes: 60, image: null, isFeatured: false,
      sortOrder: 0, createdAt: '2026-01-01T00:00:00Z', detailPage: { pageId: 'p-contact' }, status: 'Active',
    },
  ],
};

export function SiteApp({ tree, menu }: { tree: ComponentNode | PageRoot; menu?: readonly SiteMenuItem[] }) {
  return (
    <div style={themeStyle()}>
      <RenderContextProvider value={{ bindingData }}>
        <SiteLayout shop={{ name: 'Spa ABC', logoUrl: '/media/s/logo.png' }} homeHref="/" year={2026} menuItems={menu}>
          <RenderTree tree={tree} basePath="" locale="vi" defaultLocale="vi" pages={pages} />
        </SiteLayout>
      </RenderContextProvider>
    </div>
  );
}
