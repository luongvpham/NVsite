import { componentManifests, registryMap, type ComponentNode } from '@vsite/builder-components';
import { fixturesFor } from '@vsite/builder-components/src/fixtures';
import { RenderTree, SiteLayout, type PageRoot, type SiteMenuItem } from '@vsite/builder-renderer';
import type { CSSProperties, ReactNode } from 'react';
import { LabRenderContext } from './lab-context';
import { toHash, type Frame, type LabRoute } from './route';
import { LAB_PAGES } from './pages/spa';
import { labDesign } from './styles';
import { Toolbar } from './toolbar';

export interface LabTarget {
  type: string;
  variant: string;
  fixture: string;
}

/** Mọi variant × mọi fixture của type đó — `shoot.mjs` đọc qua `window.__LAB__.targets`. */
export const LAB_TARGETS: LabTarget[] = Object.keys(registryMap).flatMap((key) => {
  const [type = '', variant = ''] = key.split('/');
  return Object.keys(fixturesFor(key) ?? {}).map((fixture) => ({ type, variant, fixture }));
});

/** Bề rộng khung (px). `narrow` = cột 360px — trang vẫn 1440 (`shoot.mjs` đặt viewport 1440). */
const FRAME_WIDTH: Record<Frame, number> = { '375': 375, '768': 768, '1440': 1440, narrow: 360 };

/** Khối chứa (Section) cần con để thấy được khung: thêm một đoạn văn mẫu. */
const SAMPLE_CHILD = {
  id: 'lab-child',
  type: 'RichText',
  variant: 'RichText01',
  props: { content: '<p>Nội dung mẫu bên trong khối chứa — đoạn văn để thấy lề và bề rộng.</p>' },
};

function nodeFor(type: string, variant: string, props: Record<string, unknown>, id = 'lab-node'): ComponentNode {
  return {
    id,
    type,
    variant,
    props,
    ...(type === 'Section' ? { children: [SAMPLE_CHILD] } : {}),
  } as unknown as ComponentNode;
}

function treeFor(node: ComponentNode, nested: boolean): PageRoot {
  const child = nested
    ? ({
        id: 'lab-wrap',
        type: 'Section',
        variant: 'Section01',
        props: {},
        children: [node],
      } as unknown as ComponentNode)
    : node;
  return { id: 'root', type: 'Page', children: [child] };
}

const LABEL_STYLE: CSSProperties = {
  font: '12px/1.4 ui-monospace, monospace',
  color: '#64748b',
  background: '#f1f5f9',
  padding: '4px 8px',
  borderTop: '1px solid #cbd5e1',
};

function ComponentView({ route }: { route: LabRoute }) {
  const key = `${route.type ?? ''}/${route.variant ?? ''}`;
  const props = fixturesFor(key)?.[route.fixture ?? 'default'];
  if (!Object.hasOwn(registryMap, key) || props === undefined) {
    return (
      <p style={LABEL_STYLE}>
        Không có component/fixture: {key} · {route.fixture}
      </p>
    );
  }
  return (
    <RenderTree
      tree={treeFor(nodeFor(route.type ?? '', route.variant ?? '', props), route.nested)}
    />
  );
}

function AllView({ route }: { route: LabRoute }) {
  return (
    <>
      {Object.keys(registryMap).map((key) => {
        const [type = '', variant = ''] = key.split('/');
        const props = fixturesFor(key)?.default ?? {};
        return (
          <div key={key} data-lab-item={key}>
            <a
              style={{ ...LABEL_STYLE, display: 'block', textDecoration: 'none' }}
              href={toHash({ ...route, view: 'component', type, variant, fixture: 'default' })}
            >
              {key} · default
            </a>
            <RenderTree tree={treeFor(nodeFor(type, variant, props), route.nested)} />
          </div>
        );
      })}
    </>
  );
}

const SHELL_PROPS = new Set(['background', 'paddingY', 'maxWidth']);
const hasValue = (v: unknown) =>
  v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0);

const PANEL: CSSProperties = {
  font: '14px/1.5 system-ui, sans-serif',
  color: '#0f172a',
  background: '#f8fafc',
  borderTop: '1px solid #cbd5e1',
  borderBottom: '1px solid #e2e8f0',
  padding: '12px 16px',
};
const CHIP: CSSProperties = {
  display: 'inline-block',
  margin: '4px 6px 0 0',
  padding: '1px 8px',
  borderRadius: 999,
  fontSize: 12,
  border: '1px solid #94a3b8',
};

/** `#/` — mục lục: mỗi component một thẻ (nhãn, mô tả, số variant), bấm sang trang so variant. */
function IndexView({ route }: { route: LabRoute }) {
  return (
    <div style={{ ...PANEL, borderTop: 'none', display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
      {componentManifests.map((m) => (
        <a
          key={m.type}
          href={toHash({ ...route, view: 'type', type: m.type, fixture: 'default', shot: false })}
          style={{ display: 'block', padding: 12, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8, color: 'inherit', textDecoration: 'none' }}
        >
          <strong>{m.label}</strong> <code style={{ color: '#64748b' }}>{m.type}</code>
          <div style={{ fontSize: 12, color: '#475569' }}>
            {`${String(m.variants.length)} variant · ${String(Object.keys(fixturesFor(`${m.type}/`) ?? {}).length)} bộ dữ liệu`}
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#334155' }}>{m.description}</p>
        </a>
      ))}
    </div>
  );
}

/**
 * `#/t/{Type}/{fixture}` — MỌI variant của một component, cùng một bộ dữ liệu, để người review so: tên + mô tả "Dùng khi…"
 * của variant, danh sách thành phần (nhãn prop trong `usesProps`; mờ = bộ dữ liệu này để trống), rồi khối render thật.
 */
function TypeView({ route }: { route: LabRoute }) {
  const manifest = componentManifests.find((m) => m.type === route.type);
  const props = fixturesFor(`${route.type ?? ''}/`)?.[route.fixture ?? 'default'];
  if (!manifest || props === undefined) {
    return (
      <p style={LABEL_STYLE}>
        Không có component/bộ dữ liệu: {route.type} · {route.fixture}
      </p>
    );
  }
  return (
    <>
      <div style={{ ...PANEL, borderTop: 'none' }}>
        <strong style={{ fontSize: 18 }}>{manifest.label}</strong> <code>{manifest.type}</code>
        <p style={{ margin: '4px 0 0' }}>{manifest.description}</p>
      </div>
      {manifest.variants.map((v) => {
        const parts = v.usesProps.filter((p) => !SHELL_PROPS.has(p));
        return (
          <section key={v.key} data-lab-variant={`${manifest.type}/${v.key}`} style={{ marginBottom: 32 }}>
            <div style={PANEL}>
              <strong>{v.key}</strong> — {v.label}
              <p style={{ margin: '4px 0', fontSize: 13, color: '#334155' }}>{v.description}</p>
              <div style={{ fontSize: 12, color: '#475569' }}>
                Thành phần:{' '}
                {parts.map((p) => {
                  const filled = hasValue(props[p]);
                  return (
                    <span
                      key={p}
                      title={filled ? p : `${p} — bộ dữ liệu này để trống`}
                      style={{ ...CHIP, opacity: filled ? 1 : 0.45, background: filled ? '#e0f2fe' : 'transparent' }}
                    >
                      {(manifest.props[p] as { label?: string } | undefined)?.label ?? p}
                    </span>
                  );
                })}
              </div>
            </div>
            <RenderTree tree={treeFor(nodeFor(manifest.type, v.key, props), route.nested)} />
          </section>
        );
      })}
    </>
  );
}

/** Menu mẫu 3 cấp (desktop hover + `<details>` mobile) — giống đầu ra `resolveNavigation`. */
const SITE_MENU: SiteMenuItem[] = [
  { label: 'Trang chủ', href: '#' },
  {
    label: 'Dịch vụ',
    href: '#',
    children: [
      { label: 'Massage', href: '#', children: [{ label: 'Massage đá nóng', href: '#' }] },
      { label: 'Chăm sóc da', href: '#' },
    ],
  },
  { label: 'Bảng giá', href: '#' },
  { label: 'Liên hệ', href: '#' },
];

/** Khối của trang mẫu: tràn viền (Hero), khung mặc định `xl`, Section có khối lồng, dải CTA — xem mép thẳng với header/footer. */
const SITE_BLOCKS: [type: string, variant: string, fixture: string][] = [
  ['Hero', 'Hero01', 'default'],
  ['FeatureGrid', 'FeatureGrid01', 'default'],
  ['Section', 'Section01', 'default'],
  ['Faq', 'Faq01', 'default'],
  ['CtaBand', 'CtaBand01', 'default'],
];

/** `#/site` (T7): `SiteLayout` thật + vài khối qua `RenderTree` — cùng thứ tự lớp với `apps/web` (`site-view.tsx`). */
function SiteView() {
  const tree: PageRoot = {
    id: 'root',
    type: 'Page',
    children: SITE_BLOCKS.map(([type, variant, fixture], i) => ({
      ...nodeFor(type, variant, fixturesFor(`${type}/${variant}`)?.[fixture] ?? {}),
      id: `lab-site-${String(i)}`,
    })),
  };
  return (
    <SiteLayout
      shop={{ name: 'Spa Thảo Mộc', logoUrl: null }}
      homeHref="#"
      menuItems={SITE_MENU}
      contact={{ address: '12 Lê Lợi, Quận 1, TP.HCM', phone: '0900 000 000' }}
      year={2026}
    >
      <RenderTree tree={tree} />
    </SiteLayout>
  );
}

/** `#/p/{page}` — trang mẫu nhiều khối trong SiteLayout thật; phong cách áp ở gốc trang (`App`), không ở đây. */
function PageView({ route }: { route: LabRoute }) {
  const page = Object.hasOwn(LAB_PAGES, route.page ?? '') ? LAB_PAGES[route.page ?? ''] : undefined;
  if (!page) {
    return (
      <p style={LABEL_STYLE}>
        Không có trang mẫu: {route.page} (có: {Object.keys(LAB_PAGES).join(', ')})
      </p>
    );
  }
  const tree: PageRoot = {
    id: 'root',
    type: 'Page',
    children: page.blocks.map((b, i) => nodeFor(b.type, b.variant, b.props, `lab-${page.id}-${String(i)}`)),
  };
  return (
    <SiteLayout
      shop={{ name: page.shopName, logoUrl: null }}
      homeHref="#"
      menuItems={page.menu}
      contact={{ address: '12 Lê Lợi, Quận 3, TP.HCM', phone: '0900 000 000' }}
      year={2026}
    >
      <RenderTree tree={tree} />
    </SiteLayout>
  );
}

export function App({ route }: { route: LabRoute }) {
  const width = FRAME_WIDTH[route.frame];
  let body: ReactNode;
  if (route.view === 'index') body = <IndexView route={route} />;
  else if (route.view === 'type') body = <TypeView route={route} />;
  else if (route.view === 'component') body = <ComponentView route={route} />;
  else if (route.view === 'site') body = <SiteView />;
  else if (route.view === 'page') body = <PageView route={route} />;
  else body = <AllView route={route} />;

  // style gốc + data-vs-* cùng MỘT phần tử (recipe CSS đọc cả hai); none ⇒ theme a/b như trước.
  const { style, attrs } = labDesign(route.style, route.theme);
  return (
    <>
      {route.shot ? null : <Toolbar route={route} />}
      {/* Trang mang theme (nền/chữ/font); khung là phần tử được chụp. */}
      <div data-lab-page="" {...attrs} style={{ ...(style as CSSProperties), minHeight: '100vh' }}>
        <div
          data-lab-frame=""
          data-lab-route={toHash({ ...route, shot: false })}
          style={{
            width,
            maxWidth: '100%',
            margin: '0 auto',
            outline: route.shot ? undefined : '1px dashed #94a3b8',
          }}
        >
          <LabRenderContext editing={route.editing}>{body}</LabRenderContext>
        </div>
      </div>
    </>
  );
}
