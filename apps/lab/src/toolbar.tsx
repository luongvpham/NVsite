import { componentManifests, registryMap } from '@vsite/builder-components';
import { fixturesFor } from '@vsite/builder-components/src/fixtures';
import type { CSSProperties } from 'react';
import { LAB_PAGES } from './pages/spa';
import { FRAMES, STYLE_CHOICES, THEMES, toHash, type LabRoute } from './route';

const BAR: CSSProperties = {
  position: 'sticky',
  top: 0,
  zIndex: 50,
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
  alignItems: 'center',
  padding: '8px 12px',
  font: '13px/1.4 system-ui, sans-serif',
  background: '#0f172a',
  color: '#e2e8f0',
};

const go = (route: LabRoute) => {
  window.location.hash = toHash(route);
};

/** Thanh công cụ của lab (ẩn khi `shot=1`). Mọi thay đổi chỉ đổi hash — trạng thái nằm trên URL. */
export function Toolbar({ route }: { route: LabRoute }) {
  const key = route.view === 'component' ? `${route.type ?? ''}/${route.variant ?? ''}` : '';
  const hasFixture = route.view === 'component' || route.view === 'type';
  const fixtures = Object.keys(fixturesFor(route.view === 'type' ? `${route.type ?? ''}/` : key) ?? {});

  return (
    <div style={BAR}>
      <strong>vsite lab</strong>
      <a style={{ color: '#93c5fd' }} href={toHash({ ...route, view: 'index' })}>
        Mục lục
      </a>
      <label>
        Component{' '}
        <select
          value={route.view === 'type' ? (route.type ?? '') : ''}
          onChange={(e) => {
            go({ ...route, view: 'type', type: e.target.value, fixture: 'default' });
          }}
        >
          <option value="">—</option>
          {componentManifests.map((m) => (
            <option key={m.type} value={m.type}>
              {m.label} ({m.type})
            </option>
          ))}
        </select>
      </label>
      <a style={{ color: '#93c5fd' }} href={toHash({ ...route, view: 'all' })}>
        Tất cả
      </a>
      <a style={{ color: '#93c5fd' }} href={toHash({ ...route, view: 'site' })}>
        Site
      </a>
      {Object.values(LAB_PAGES).map((p) => (
        <a
          key={p.id}
          style={{ color: '#93c5fd' }}
          href={toHash({ ...route, view: 'page', page: p.id, style: p.defaultStyle })}
        >
          Trang {p.id}
        </a>
      ))}
      <label>
        Variant{' '}
        <select
          value={key}
          onChange={(e) => {
            const [type, variant] = e.target.value.split('/');
            go({ ...route, view: 'component', type, variant, fixture: 'default' });
          }}
        >
          <option value="">—</option>
          {Object.keys(registryMap).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      {hasFixture ? (
        <label>
          Bộ dữ liệu{' '}
          <select
            value={route.fixture}
            onChange={(e) => {
              go({ ...route, fixture: e.target.value });
            }}
          >
            {fixtures.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Theme{' '}
        <select
          value={route.theme}
          onChange={(e) => {
            go({ ...route, theme: e.target.value as LabRoute['theme'] });
          }}
        >
          {THEMES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label>
        Phong cách{' '}
        <select
          value={route.style}
          onChange={(e) => {
            go({ ...route, style: e.target.value as LabRoute['style'] });
          }}
        >
          {STYLE_CHOICES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </label>
      <label>
        Khung{' '}
        <select
          value={route.frame}
          onChange={(e) => {
            go({ ...route, frame: e.target.value as LabRoute['frame'] });
          }}
        >
          {FRAMES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={route.editing}
          onChange={(e) => {
            go({ ...route, editing: e.target.checked });
          }}
        />{' '}
        editing
      </label>
      <label>
        <input
          type="checkbox"
          checked={route.nested}
          onChange={(e) => {
            go({ ...route, nested: e.target.checked });
          }}
        />{' '}
        trong Section
      </label>
    </div>
  );
}
