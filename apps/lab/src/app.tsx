import { registryMap, type ComponentNode } from '@vsite/builder-components';
import { fixturesFor } from '@vsite/builder-components/src/fixtures';
import { RenderTree, type PageRoot } from '@vsite/builder-renderer';
import { themeStyle } from '@vsite/theme-engine';
import type { CSSProperties, ReactNode } from 'react';
import { LabRenderContext } from './lab-context';
import { toHash, type Frame, type LabRoute } from './route';
import { LAB_THEMES } from './themes';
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

function nodeFor(type: string, variant: string, props: Record<string, unknown>): ComponentNode {
  return {
    id: 'lab-node',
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

export function App({ route }: { route: LabRoute }) {
  const width = FRAME_WIDTH[route.frame];
  let body: ReactNode;
  if (route.view === 'component') body = <ComponentView route={route} />;
  else body = <AllView route={route} />;

  return (
    <>
      {route.shot ? null : <Toolbar route={route} />}
      {/* Trang mang theme (nền/chữ/font); khung là phần tử được chụp. */}
      <div
        data-lab-page=""
        style={{ ...(themeStyle(LAB_THEMES[route.theme]) as CSSProperties), minHeight: '100vh' }}
      >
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
