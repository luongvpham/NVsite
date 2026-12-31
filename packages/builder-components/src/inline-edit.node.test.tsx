// @vitest-environment node
import type { ComponentType, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { registryMap } from '../generated/registry-map';
import type { PropDef } from '../meta/prop-kinds';
import { RenderContextProvider } from './context';
import { FIXTURE_BINDING_DATA, fixturesFor } from './fixtures';
import { componentManifests } from './manifests';
import { ButtonGroup } from './primitives';

/**
 * #136 (WEBSITE-016 T9) — khi `inlineEdit`, mỗi khối gắn `data-vs-edit="<đường dẫn prop>"` lên phần tử hiển thị prop sửa
 * được. Đường dẫn suy từ manifest; thêm khối/prop mà quên khai chỗ sửa ⇒ đỏ ở đây.
 */
const KEYS = Object.keys(registryMap);

type Props = Record<string, unknown>;
type Ctx = { editing?: boolean; inlineEdit?: boolean };
const INLINE: Ctx = { editing: true, inlineEdit: true };

function render(key: string, props: Props, ctx: Ctx = INLINE): string {
  const Component = registryMap[key] as ComponentType<Props & { children?: ReactNode }> | undefined;
  if (!Component) throw new Error(`registryMap thiếu ${key}`);
  return renderToStaticMarkup(
    <RenderContextProvider value={{ bindingData: FIXTURE_BINDING_DATA, ...ctx }}>
      <Component {...props}>{key.startsWith('Section') ? <p>nội dung</p> : null}</Component>
    </RenderContextProvider>,
  );
}

const pathsIn = (html: string) => [...html.matchAll(/ data-vs-edit="([^"]*)"/g)].map((m) => m[1] ?? '');
const pathSet = (html: string) => [...new Set(pathsIn(html))].sort();

function manifestOf(key: string) {
  const [type, variantKey] = key.split('/');
  const manifest = componentManifests.find((m) => m.type === type);
  const variant = manifest?.variants.find((v) => v.key === variantKey);
  if (!manifest || !variant) throw new Error(`manifest thiếu ${key}`);
  return { manifest, variant };
}

/** Nhóm nút = group có `label` + `target`; đường dẫn là tên nhóm. */
const isButton = (def: PropDef) => def.kind === 'group' && 'label' in def.props && 'target' in def.props;

const filled = (def: PropDef, value: unknown): boolean => {
  const v = value as { imageId?: string; label?: string } | undefined;
  if (def.kind === 'text' || def.kind === 'icon') return typeof value === 'string' && value.trim() !== '';
  if (def.kind === 'richText') return typeof value === 'string' && value.replace(/<[^>]*>/g, '').trim() !== '';
  if (def.kind === 'image') return Boolean(v?.imageId);
  return isButton(def) && Boolean(v?.label?.trim());
};

/** Đường dẫn phải có: prop sửa được trong `usesProps` của variant mà fixture có giá trị. */
function expectedPaths(key: string, props: Props): string[] {
  const { manifest, variant } = manifestOf(key);
  const out: string[] = [];
  for (const name of variant.usesProps) {
    const def = manifest.props[name];
    if (!def) continue;
    if (def.kind === 'list') {
      ((props[name] ?? []) as Props[]).forEach((item, i) => {
        for (const [prop, itemDef] of Object.entries(def.itemProps)) {
          if (filled(itemDef, item[prop])) out.push(`${name}.${String(i)}.${prop}`);
        }
      });
    } else if (filled(def, props[name])) out.push(name);
  }
  return out.sort();
}

/** Prop của manifest mà `path` trỏ tới (trong `usesProps`), kèm giá trị; không có ⇒ `undefined`. */
function resolvePath(key: string, props: Props, path: string): { def: PropDef; value: unknown } | undefined {
  const { manifest, variant } = manifestOf(key);
  const [name = '', index, prop, ...rest] = path.split('.');
  const def = variant.usesProps.includes(name) ? manifest.props[name] : undefined;
  if (!def || rest.length > 0) return undefined;
  if (index === undefined) return def.kind === 'list' ? undefined : { def, value: props[name] };
  if (def.kind !== 'list' || !/^\d+$/.test(index) || prop === undefined) return undefined;
  const itemDef = def.itemProps[prop];
  const item = (props[name] as Props[] | undefined)?.[Number(index)];
  return itemDef && item ? { def: itemDef, value: item[prop] } : undefined;
}

/**
 * Chỗ cố ý lệch giữa manifest và HTML của fixture `default`. `items.*` = mọi vị trí. `missing`: prop có giá trị mà không có
 * chỗ bấm; `extra`: có chỗ bấm dù prop trống. Ngoại lệ không còn cần ⇒ đỏ.
 */
const EXCEPTIONS: { key: string; path: string; kind: 'missing' | 'extra'; why: string }[] = [
  { key: 'FeatureGrid/FeatureGrid01', path: 'items.*.image', kind: 'missing', why: 'biến thể biểu tượng không vẽ ảnh' },
  { key: 'FeatureGrid/FeatureGrid02', path: 'items.*.icon', kind: 'missing', why: 'biến thể ảnh không vẽ biểu tượng' },
  { key: 'FeatureGrid/FeatureGrid03', path: 'items.*.icon', kind: 'missing', why: 'biến thể ảnh không vẽ biểu tượng' },
  { key: 'LogoStrip/LogoStrip01', path: 'items.*.name', kind: 'missing', why: 'đã có ảnh thì tên chỉ là `alt`' },
  { key: 'Testimonials/Testimonials01', path: 'items.*.avatar', kind: 'extra', why: 'chữ cái đầu đứng chỗ ảnh đại diện trống' },
  { key: 'Testimonials/Testimonials02', path: 'items.*.avatar', kind: 'extra', why: 'chữ cái đầu đứng chỗ ảnh đại diện trống' },
];
const anyIndex = (path: string) => path.replace(/\.\d+\./, '.*.');

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };
const decode = (s: string) => s.replace(/&(?:amp|lt|gt|quot|#x27);/g, (e) => ENTITIES[e] ?? e);

const CASES = KEYS.flatMap((key) =>
  Object.entries(fixturesFor(key) ?? {}).map(([name, props]) => [key, name, props] as const),
);

describe('#136 — khối khai chỗ sửa', () => {
  it.each(KEYS)('%s (default): data-vs-edit đúng bằng đường dẫn suy từ manifest', (key) => {
    const props = fixturesFor(key)?.default ?? {};
    const expected = expectedPaths(key, props);
    const actual = pathSet(render(key, props));
    const diff = [
      ...expected.filter((p) => !actual.includes(p)).map((path) => ({ kind: 'missing' as const, path })),
      ...actual.filter((p) => !expected.includes(p)).map((path) => ({ kind: 'extra' as const, path })),
    ];
    const mine = EXCEPTIONS.filter((e) => e.key === key);
    const allowed = (d: (typeof diff)[number]) => mine.some((e) => e.kind === d.kind && e.path === anyIndex(d.path));
    expect(diff.filter((d) => !allowed(d))).toEqual([]);
    const unused = mine.filter((e) => !diff.some((d) => d.kind === e.kind && anyIndex(d.path) === e.path));
    expect(unused, 'ngoại lệ thừa — gỡ khỏi EXCEPTIONS').toEqual([]);
  });

  it('ngoại lệ chỉ trỏ tới key có thật, đều có lý do', () => {
    for (const e of EXCEPTIONS) {
      expect(KEYS).toContain(e.key);
      expect(e.why).not.toBe('');
    }
  });

  it.each(CASES)('%s %s: path trỏ tới prop thật; chữ thường là span chứa đúng giá trị', (key, _name, props) => {
    const html = render(key, props);
    for (const path of pathsIn(html)) {
      const target = resolvePath(key, props, path);
      expect(target, path).toBeDefined();
      if (target?.def.kind !== 'text') continue;
      // Span một con duy nhất là text (hoặc rỗng khi là chỗ giữ).
      const spans = [...html.matchAll(new RegExp(`<span data-vs-edit="${path.replace(/\./g, '\\.')}"[^>]*>([^<]*)</span>`, 'g'))];
      expect(spans.length, path).toBeGreaterThan(0);
      for (const span of spans) expect(decode(span[1] ?? ''), path).toBe(target.value ?? '');
    }
  });

  it.each(CASES)('%s %s: cờ tắt (site, editor, hoặc inlineEdit ngoài editor) ⇒ không data-vs-edit', (key, _name, props) => {
    for (const ctx of [{}, { editing: true }, { inlineEdit: true }]) {
      const html = render(key, props, ctx);
      expect(html).not.toContain('data-vs-edit');
      expect(html).not.toContain('data-vs-placeholder');
      expect(html).not.toContain('data-vs-item');
    }
  });
});

const itemsIn = (html: string) => [...html.matchAll(/ data-vs-item="([^"]*)"/g)].map((m) => m[1] ?? '');

describe('mục trong danh sách khai gốc của mình', () => {
  const listKeys = KEYS.filter((key) => {
    const { manifest, variant } = manifestOf(key);
    return variant.usesProps.some((name) => manifest.props[name]?.kind === 'list');
  });

  it('có khối danh sách, và danh sách luôn tên là `items` (useItemAttrs dựa vào đó)', () => {
    expect(listKeys.length).toBeGreaterThan(0);
    for (const { props } of componentManifests) {
      for (const [name, def] of Object.entries(props)) if (def.kind === 'list') expect(name).toBe('items');
    }
  });

  it.each(listKeys)('%s: mỗi mục đúng một phần tử `data-vs-item`, kể cả mục trống', (key) => {
    const items = [...((fixturesFor(key)?.default as Props).items as Props[]), {}];
    expect(itemsIn(render(key, { ...fixturesFor(key)?.default, items }))).toEqual(items.map((_, i) => `items.${String(i)}`));
  });

  it.each(listKeys)('%s: mục trống hoàn toàn vẫn có chỗ bấm để điền', (key) => {
    expect(pathsIn(render(key, { items: [{}] })).some((path) => path.startsWith('items.0.'))).toBe(true);
  });
});

const IMG = { imageId: 'spa/gallery-01', alt: '' };

describe('#136 — chỉ số là vị trí gốc trong items', () => {
  it.each(['Gallery/Gallery01', 'Gallery/Gallery02'])('%s: ảnh trống ở giữa không làm lệch số (R4), và có ô để chọn ảnh', (key) => {
    const paths = pathSet(render(key, { items: [{ image: IMG }, {}, { image: IMG }] }));
    expect(paths).toEqual(['items.0.image', 'items.1.image', 'items.2.image']);
  });

  it.each(KEYS.filter((k) => k.startsWith('FeatureGrid/')))('%s: thẻ trống ở giữa', (key) => {
    const item = { title: 'A', icon: 'Leaf', image: IMG };
    const paths = pathsIn(render(key, { items: [item, {}, { ...item, title: 'C' }] }));
    expect(paths.filter((p) => p.endsWith('.title'))).toEqual(['items.0.title', 'items.1.title', 'items.2.title']);
    expect(paths.includes('items.1.image')).toBe(key !== 'FeatureGrid/FeatureGrid01');
  });

  it('ButtonGroup: nút đầu trống ⇒ nút hiện ra mang path của chính nó', () => {
    const html = renderToStaticMarkup(
      <RenderContextProvider value={INLINE}>
        <ButtonGroup buttons={[{ label: ' ' }, { label: 'Gọi' }]} edit={['cta', 'cta2']} />
      </RenderContextProvider>,
    );
    expect(pathsIn(html)).toEqual(['cta2']);
  });

  it.each(KEYS.filter((k) => /^(Hero|CtaBand)\//.test(k)))('%s: nút đầu trống ⇒ cta2', (key) => {
    const paths = pathsIn(render(key, { title: 'T', heading: 'H', cta: {}, cta2: { label: 'Gọi' } }));
    expect(paths).toContain('cta2');
    expect(paths).not.toContain('cta');
  });
});

describe('#136 — chỗ giữ khi trống, chỉ khi inlineEdit', () => {
  it.each(['Hero/Hero01', 'Hero/Hero02'])('%s: tiêu đề trống ⇒ span rỗng có data-vs-placeholder', (key) => {
    expect(render(key, {})).toMatch(/<span data-vs-edit="title" data-vs-placeholder="Nhập tiêu đề" class="[^"]*"><\/span>/);
    expect(render(key, {}, { editing: true })).not.toContain('Nhập tiêu đề');
  });

  it.each([
    ['FeatureGrid/FeatureGrid01', 'title', 'Chưa có tiêu đề'],
    ['Steps/Steps01', 'title', 'Chưa có tiêu đề'],
    ['Faq/Faq01', 'question', 'Chưa có câu hỏi'],
    ['Stats/Stats01', 'value', 'Chưa có con số'],
    ['Testimonials/Testimonials01', 'quote', 'Chưa có lời trích'],
  ])('%s: items.0.%s trống ⇒ chỗ giữ nằm ở attribute, span không chứa chữ', (key, prop, hint) => {
    const html = render(key, { items: [{}] });
    expect(html).toContain(`<span data-vs-edit="items.0.${prop}" data-vs-placeholder="${hint}"`);
    expect(html).not.toContain(`>${hint}<`);
    expect(render(key, { items: [{}] }, { editing: true })).toContain(`>${hint}<`);
  });

  it('FeatureGrid01: biểu tượng trống ⇒ ô viền đứt 32px', () => {
    const html = render('FeatureGrid/FeatureGrid01', { items: [{ title: 'A' }] });
    expect(html).toMatch(/<span data-vs-edit="items\.0\.icon" class="[^"]*size-8[^"]*border-dashed/);
  });

  it.each(['FeatureGrid/FeatureGrid02', 'FeatureGrid/FeatureGrid03'])('%s: ảnh thẻ trống ⇒ ô chọn ảnh, chỉ khi inlineEdit', (key) => {
    expect(pathsIn(render(key, { items: [{ title: 'A' }] }))).toEqual(['items.0.image', 'items.0.title']);
    expect(render(key, { items: [{ title: 'A' }] }, { editing: true })).not.toContain('data-vs-media-placeholder');
  });
});
