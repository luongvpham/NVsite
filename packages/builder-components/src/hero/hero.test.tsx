import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { HeroProps } from '../../generated/component-types';
import manifest from '../../registry/hero.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Hero01 from './Hero01';
import Hero02 from './Hero02';

const VARIANTS: [string, ComponentType<HeroProps>][] = [
  ['Hero01', Hero01],
  ['Hero02', Hero02],
];

const resolveUrl: RenderContextValue['resolveUrl'] = (link) => (link.kind === 'page' ? `/p/${link.pageId}` : '#x');

function renderWith(Component: ComponentType<HeroProps>, props: HeroProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('subtitle là richText: <strong> in đậm, không in thô thẻ', () => {
    expect(manifest.props.subtitle.profile).toBe('inline');
    const { container } = renderWith(Component, { title: 'Chào', subtitle: 'Xin <strong>chào</strong> bạn' });
    expect(container.querySelector('strong')?.textContent).toBe('chào');
    expect(container.textContent).not.toContain('<strong>');
  });

  it('subtitle chuỗi thường giữ nguyên chữ (R8), kể cả ký tự &', () => {
    const { container } = renderWith(Component, { title: 'Chào', subtitle: 'Spa & Massage' });
    expect(container.textContent).toContain('Spa & Massage');
  });

  it('subtitle lọc <script>, thẻ ngoài profile inline và thuộc tính nguy hiểm', () => {
    const { container } = renderWith(Component, {
      title: 'Chào',
      subtitle: '<h2>Lớn</h2><script>alert(1)</script><img src="x" onerror="alert(1)"><strong>Đậm</strong>',
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img[onerror]')).toBeNull();
    expect(container.querySelector('h2')).toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('Đậm');
    expect(container.textContent).toContain('Lớn');
  });

  it('subtitle rỗng sau sanitize ⇒ không có thẻ rỗng', () => {
    const { container } = renderWith(Component, { title: 'Chào', subtitle: '<script>x</script>' });
    expect(container.querySelector('p')).toBeNull();
  });

  it('có eyebrow ⇒ hiện dòng chữ nhỏ; thiếu ⇒ không có thẻ', () => {
    const withEyebrow = renderWith(Component, { title: 'Chào', eyebrow: 'Spa cao cấp' }).container;
    expect(withEyebrow.querySelector('p')?.textContent).toBe('Spa cao cấp');
    const without = renderWith(Component, { title: 'Chào' }).container;
    expect(without.querySelector('p')).toBeNull();
    expect(renderWith(Component, { title: 'Chào', eyebrow: '' }).container.querySelector('p')).toBeNull();
  });

  it('eyebrow chỉ có khoảng trắng ⇒ không có thẻ (S4)', () => {
    expect(renderWith(Component, { title: 'Chào', eyebrow: '   ' }).container.querySelector('p')).toBeNull();
    expect(renderWith(Component, { title: 'Chào', eyebrow: '\n\t' }).container.querySelector('p')).toBeNull();
  });

  it('eyebrow nằm trước tiêu đề', () => {
    const { container } = renderWith(Component, { title: 'Chào', eyebrow: 'Spa' });
    const eyebrow = container.querySelector('p');
    const h1 = container.querySelector('h1');
    expect(eyebrow && h1 && eyebrow.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('hai nút qua ctx.resolveUrl theo thứ tự cta rồi cta2; nút đầu là primary', () => {
    const { container } = renderWith(
      Component,
      {
        title: 'Chào',
        cta: { label: 'Đặt lịch', target: { kind: 'page', pageId: 'p1' } },
        cta2: { label: 'Nhắn Zalo', target: { kind: 'external', url: 'https://zalo.me/1' } },
      },
      { resolveUrl },
    );
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(2);
    expect(anchors[0]?.getAttribute('href')).toBe('/p/p1');
    // Nút chính tô màu qua class `bg-[var(--vs-btn-bg,var(--vs-accent,…))]` (primitive Button, T6; #129, recipe WEBSITE-011 T4 — rơi về primary), nút phụ chỉ viền.
    expect(anchors[0]?.className).toContain('bg-[var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,');
    expect(anchors[1]?.getAttribute('href')).toBe('#x');
    expect(anchors[1]?.textContent).toBe('Nhắn Zalo');
    expect(anchors[1]?.className).not.toContain('bg-[var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,');
    expect(anchors[1]?.className).toContain('border');
  });

  it('nút không label ⇒ ẩn; chỉ cta2 có label ⇒ nút duy nhất là primary; không target ⇒ "#"', () => {
    const { container } = renderWith(Component, { title: 'Chào', cta: { target: { kind: 'page', pageId: 'p1' } }, cta2: { label: 'Gọi ngay' } }, { resolveUrl });
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]?.textContent).toBe('Gọi ngay');
    expect(anchors[0]?.getAttribute('href')).toBe('#');
    expect(anchors[0]?.className).toContain('bg-[var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,');
  });

  it('thiếu cta và cta2 ⇒ không có nút', () => {
    expect(renderWith(Component, { title: 'Chào', cta: {}, cta2: {} }).container.querySelector('a')).toBeNull();
  });
});

describe.each(VARIANTS)('%s — khung giao diện (WEBSITE-010 T6)', (_key, Component) => {
  const full: HeroProps = {
    eyebrow: 'Spa',
    title: 'Chào',
    subtitle: 'Phụ',
    image: { imageId: 'img-1' },
    cta: { label: 'Đặt lịch' },
    cta2: { label: 'Bảng giá' },
  };

  it('ảnh Hero tải ngay, ưu tiên cao — thường là khối đầu trang (LCP; trước T6 là background-image tải ngay)', () => {
    const { container } = renderWith(Component, { title: 'Chào', image: { imageId: 'a' } });
    const img = container.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('eager');
    expect(img?.getAttribute('fetchpriority')).toBe('high');
  });

  it('tiêu đề là h1 cỡ display, font heading, xuống dòng được với chuỗi dài (R4)', () => {
    const h1 = renderWith(Component, full).container.querySelector('h1');
    expect(h1?.className).toContain('text-vs-display');
    expect(h1?.className).toContain('font-vs-heading');
    expect(h1?.className).toContain('wrap-anywhere');
    expect(h1?.className).not.toContain('overflow-hidden');
  });

  it('nút cao ≥ 44px (min-h-11)', () => {
    for (const a of renderWith(Component, full).container.querySelectorAll('a')) {
      expect(a.className).toMatch(/\bmin-h-1[12]\b/);
    }
  });

  it('layout theo bề rộng khối: không còn class md:/lg:/sm: theo cửa sổ (R5)', () => {
    const html = renderWith(Component, full).container.innerHTML;
    expect(html).not.toMatch(/class="[^"]*(?<![@\w])(sm|md|lg|xl):/);
  });
});

describe('Hero01 — ảnh nền + lớp phủ', () => {
  it('khung trên ảnh: gốc đặt bộ màu on-image — nút outline/underline (mực accent) trắng, nút solid giữ primary (T5 fix)', () => {
    const { container } = renderWith(Hero01, {
      title: 'Chào',
      image: { imageId: 'img-1' },
      background: 'primary',
      cta: { label: 'Đặt lịch' },
      cta2: { label: 'Gọi' },
    });
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--vs-accent-ink')).toBe('#ffffff');
    expect(root.style.getPropertyValue('--vs-color-text')).toBe('#ffffff');
    expect(root.style.getPropertyValue('--vs-accent')).toContain('--vs-color-primary');
    expect(root.style.getPropertyValue('--vs-on-accent')).toContain('--vs-color-background');
    // Không kế thừa bộ màu của nền primary bên dưới ảnh.
    expect(root.getAttribute('style')).not.toContain('on-primary');
    // Các nút nằm trong khung đó và đọc biến của khung (solid: --vs-accent; outline: viền currentColor = trắng).
    const [solid, outline] = [...container.querySelectorAll('a')];
    expect(root.contains(solid ?? null)).toBe(true);
    expect(solid?.className).toContain('var(--vs-accent,');
    expect(outline?.className).toContain('border-[color:var(--vs-btn-line,currentColor)]');
  });

  it('ảnh ở lớp media của khung, qua ctx.resolveImage đúng preset manifest', () => {
    const calls: string[] = [];
    const { container } = renderWith(
      Hero01,
      { title: 'Chào', image: { imageId: 'img-1' } },
      { resolveImage: (id, preset) => (calls.push(`${id}|${preset}`), `/m/${id}`) },
    );
    expect(calls).toEqual([`img-1|${manifest.props.image.preset}`]);
    expect(container.querySelector('[data-vs-media] img')?.getAttribute('src')).toBe('/m/img-1');
  });

  it('overlayOpacity 0 ⇒ vẫn có gradient tối dưới chữ (R8)', () => {
    const { container } = renderWith(Hero01, { title: 'Chào', image: { imageId: 'img-1' }, overlayOpacity: 0 });
    expect(container.querySelector('[data-vs-media] [class*="bg-linear-to-t"]')).not.toBeNull();
  });

  it('chữ trên ảnh có bóng chữ để tách khỏi nền sáng (R8)', () => {
    const { container } = renderWith(Hero01, { title: 'Chào', subtitle: 'Phụ', image: { imageId: 'img-1' } });
    expect(container.querySelector('h1')?.closest('[class*="text-shadow"]')).not.toBeNull();
  });

  it('Hero02 (chữ trên nền theme) không có bóng chữ', () => {
    const { container } = renderWith(Hero02, { title: 'Chào' });
    expect(container.querySelector('[class*="text-shadow"]')).toBeNull();
  });

  it('chữ sáng (tone inverse), cao tối thiểu kiểu hero', () => {
    const root = renderWith(Hero01, { title: 'Chào' }).container.firstElementChild;
    expect(root?.className).toContain('text-white');
    expect(root?.className).toContain('min-h-100');
  });
});

describe('Hero02 — chia đôi theo bề rộng khối', () => {
  it('lưới 1 cột, 2 cột từ @3xl; ảnh qua Media 4/3', () => {
    const { container } = renderWith(Hero02, { title: 'Chào', image: { imageId: 'img-1' } });
    expect(container.querySelector('[data-grid]')?.className).toContain('@3xl:grid-cols-2');
    expect(container.querySelector('img')?.closest('[class*="aspect-4/3"]')).not.toBeNull();
  });

  it('thiếu ảnh trên site ⇒ không có ô ảnh trống', () => {
    const { container } = renderWith(Hero02, { title: 'Chào' });
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-vs-media-placeholder]')).toBeNull();
  });
});
