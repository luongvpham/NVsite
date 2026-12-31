// @vitest-environment node
import type { ComponentType, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STYLE_PROFILES } from '@vsite/theme-engine';
import { describe, expect, it } from 'vitest';
import { registryMap } from '../generated/registry-map';
import { RenderContextProvider } from './context';
import { FIXTURE_BINDING_DATA, fixturesFor } from './fixtures';

/**
 * Component đọc màu/bo góc/font/khoảng cách từ CSS variable của theme per-shop (`--vs-*`, TOOLING-001 #1), KHÔNG từ token
 * tĩnh của chrome (`bg-primary`, `text-muted-foreground`…). Render bằng `renderToStaticMarkup` ở môi trường Node: không có
 * jsdom để parse CSS nên chuỗi `style` được kiểm nguyên văn, và đồng thời chứng minh render được khi SSR (#23).
 */
/** Ca `default` của `src/fixtures.ts` (thay bảng `CASES` viết tay — WEBSITE-010 T4). */
const defaults = (key: string): Record<string, unknown> => fixturesFor(key)?.default ?? {};

const render = (key: string, props: Record<string, unknown> = defaults(key), ctx: { editing?: boolean } = {}): string => {
  const Component = registryMap[key] as ComponentType<Record<string, unknown> & { children?: ReactNode }> | undefined;
  if (!Component) throw new Error(`registryMap thiếu ${key}`);
  return renderToStaticMarkup(
    <RenderContextProvider value={{ bindingData: FIXTURE_BINDING_DATA, ...ctx }}>
      <Component {...props}>{key.startsWith('Section') ? <p>nội dung</p> : null}</Component>
    </RenderContextProvider>,
  );
};

/** Class Tailwind lấy màu từ preset TĨNH của chrome — component builder không được dùng nữa. */
const STATIC_CHROME_CLASSES = /\b(bg-primary|text-primary-foreground|text-muted-foreground|bg-muted|border-border|bg-white|text-black|bg-background|text-foreground)\b/;

describe('mọi variant: không còn màu của chrome tĩnh', () => {
  const KEYS = Object.keys(registryMap);

  it.each(KEYS)('%s', (key) => {
    const html = render(key);
    expect(html).not.toMatch(STATIC_CHROME_CLASSES);
    // Không còn mã hex cứng của theme tĩnh (chrome) trong style.
    expect(html).not.toMatch(/#2563eb|#0a0a0a|#f4f4f5|#71717a|#e4e4e7/i);
  });

  // Đọc theme qua biến `--vs-*` inline (`var(--vs-…)`) HOẶC qua utility của cầu nối Tailwind (`bg-vs-surface`,
  // `rounded-vs`…, #125). Không tính `--vs-section-gap`: `BlockShell` luôn có nó nên ca này sẽ thành vô nghĩa.
  const THEME_READ = /var\(--vs-(?!section-gap)|\b(?:bg|text|border|font|rounded|shadow|ring|from|to)-vs\b/;
  it.each(KEYS.filter((key) => key !== 'RichText/RichText01'))('%s đọc biến --vs-*', (key) => {
    expect(render(key)).toMatch(THEME_READ);
  });
});

describe('khối C1 (WEBSITE-009) — khối mới thả không có props', () => {
  const C1 = Object.keys(registryMap).filter((key) => /^(FeatureGrid|ImageText|Steps|CtaBand|Testimonials|Stats|Faq)\//.test(key));
  it('đủ 13 variant C1', () => {
    expect(C1).toHaveLength(13);
  });
  it.each(C1)('%s: props rỗng {} ⇒ site không render gì (R1)', (key) => {
    expect(render(key, {})).toBe('');
  });
  it.each(C1)('%s: props rỗng {} ⇒ editor hiện khung gợi ý dùng biến --vs-* (R1)', (key) => {
    const html = render(key, {}, { editing: true });
    expect(html).toContain('role="note"');
    expect(html).toContain('thêm nội dung ở bảng bên phải');
    expect(html).toContain('var(--vs-');
  });
});

describe('Section — background là KEY màu của theme', () => {
  it.each(['Section/Section01', 'Section/Section02'])('%s: key hợp lệ → biến của key đó, kèm màu mặc định làm dự phòng', (key) => {
    expect(render(key, { background: 'primary' })).toContain('background-color:var(--vs-color-primary, #7c3aed)');
    expect(render(key, { background: 'textMuted' })).toContain('background-color:var(--vs-color-text-muted, #6b7280)');
  });

  // Q1 (#124): trống/key lạ/key cũ ⇒ trong suốt (trước WEBSITE-010 quy về `background`).
  it.each(['Section/Section01', 'Section/Section02'])('%s: thiếu/key lạ/key cũ của theme tĩnh → trong suốt', (key) => {
    expect(render(key, {})).not.toContain('background-color');
    expect(render(key, { background: 'muted' })).not.toContain('background-color');
    expect(render(key, { background: 'foreground' })).not.toContain('background-color');
    expect(render(key, { background: '#ff0000' })).not.toContain('#ff0000'); // không nhận màu tự do (allowCustom:false)
  });

  it.each(['Section/Section01', 'Section/Section02'])('%s: khoảng cách trên/dưới theo --vs-section-gap (sm nhỏ hơn lg)', (key) => {
    const lg = render(key, { paddingY: 'lg' });
    const sm = render(key, { paddingY: 'sm' });
    expect(lg).toContain('padding-block:var(--vs-section-gap, 4rem)');
    expect(sm).toContain('padding-block:calc(var(--vs-section-gap, 4rem) * 0.4)');
    expect(lg).not.toMatch(/\bpy-(6|16)\b/);
  });

  it('Section01 giới hạn bề rộng theo maxWidth (token khung, #124)', () => {
    expect(render('Section/Section01', { maxWidth: 'lg' })).toContain('max-w-(--vs-content-lg)');
    expect(render('Section/Section01', {})).toContain('max-w-(--vs-content-xl)');
  });

  it('Section02 luôn tràn viền, bỏ qua maxWidth', () => {
    expect(render('Section/Section02', { maxWidth: 'md' })).not.toContain('max-w-');
  });
});

describe('Hero / Gallery / ServiceGrid dùng biến cho bo góc, font tiêu đề, màu chữ phụ', () => {
  it('Hero: nút CTA dùng màu primary + bo góc theo theme; tiêu đề dùng font heading (class vs-*, T6)', () => {
    for (const key of ['Hero/Hero01', 'Hero/Hero02']) {
      const html = render(key);
      // Nền/bo góc qua biến recipe (WEBSITE-011 T4), fallback = --vs-accent/primary và --vs-radius của theme.
      expect(html, key).toMatch(
        /<a [^>]*class="(?=[^"]*bg-\[var\(--vs-btn-bg,var\(--vs-accent,var\(--vs-color-primary,)(?=[^"]*\brounded-\[var\(--vs-btn-radius,var\(--vs-radius,)/,
      );
      expect(html, key).toMatch(/<h1 class="[^"]*\bfont-vs-heading\b/);
    }
  });

  it('Gallery: chú thích dùng màu chữ phụ, ảnh bo góc theo theme, tiêu đề dùng font heading', () => {
    for (const key of ['Gallery/Gallery01', 'Gallery/Gallery02']) {
      const html = render(key, { heading: 'Ảnh', items: [{ caption: 'Một', image: { imageId: 'img-1' } }] });
      expect(html, key).toContain('color:var(--vs-color-text-muted, #6b7280)');
      expect(html, key).toContain('border-radius:var(--vs-radius, 0.5rem)');
      expect(html, key).toContain('font-family:var(--vs-font-heading, ');
    }
  });

  it('ServiceGrid: thẻ dùng viền/nền/bo góc/bóng theo theme', () => {
    const html = render('ServiceGrid/ServiceGrid01');
    expect(html).toContain('border-color:var(--vs-color-border, #e5e7eb)');
    expect(html).toContain('background-color:var(--vs-color-surface, #f9fafb)');
    expect(html).toContain('border-radius:var(--vs-radius, 0.5rem)');
    expect(html).toContain('box-shadow:var(--vs-shadow, ');
  });
});

describe('khối không rẽ nhánh theo tên phong cách (WEBSITE-011 T4, #128)', () => {
  // Chỉ primitive đọc recipe qua biến CSS; id phong cách (`'elegant'`, `'modern'`…) không được xuất hiện trong `src/*/*.tsx`.
  const src = dirname(fileURLToPath(import.meta.url));
  const files = readdirSync(src, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => readdirSync(join(src, d.name)).filter((f) => f.endsWith('.tsx')).map((f) => join(src, d.name, f)));
  const ids = Object.keys(STYLE_PROFILES);

  it('có file để quét và có id phong cách', () => {
    expect(files.length).toBeGreaterThan(20);
    expect(ids.length).toBeGreaterThanOrEqual(2);
  });

  it.each(ids)("không file src/*/*.tsx nào chứa '%s'", (id) => {
    const hit = files.filter((f) => new RegExp(`['"\`]${id}['"\`]`).test(readFileSync(f, 'utf8')));
    expect(hit).toEqual([]);
  });
});

describe('hook tương tác chỉ nằm trong primitive (#133)', () => {
  // Hook sau hydrate sống ở `primitives/` (vd. Carousel). Khối tự viết `useEffect` ⇒ mỗi khối một bản cuộn/tự chạy.
  // `inspector/`, `rich-text-editor/` là giao diện editor, không render trên site.
  const src = dirname(fileURLToPath(import.meta.url));
  const files = readdirSync(src, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !['primitives', 'inspector', 'rich-text-editor'].includes(d.name))
    .flatMap((d) => readdirSync(join(src, d.name)).filter((f) => f.endsWith('.tsx')).map((f) => join(src, d.name, f)));

  it('không file khối nào gọi useEffect/useLayoutEffect', () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => /\buse(Layout)?Effect\b/.test(readFileSync(f, 'utf8')))).toEqual([]);
  });
});
