import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { CtaBandProps } from '../../generated/component-types';
import manifest from '../../registry/cta-band.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import CtaBand01 from './CtaBand01';
import CtaBand02 from './CtaBand02';

const VARIANTS: [string, ComponentType<CtaBandProps>][] = [
  ['CtaBand01', CtaBand01],
  ['CtaBand02', CtaBand02],
];

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

const resolveUrl: RenderContextValue['resolveUrl'] = (link) => (link.kind === 'page' ? `/p/${link.pageId}` : '#x');

function renderWith(Component: ComponentType<CtaBandProps>, props: CtaBandProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Component {...props} />
    </RenderContextProvider>,
  );
}

describe.each(VARIANTS)('%s', (_key, Component) => {
  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith(Component, {}).container.innerHTML).toBe('');
    // Nút không chữ / text rỗng sau sanitize ⇒ vẫn là khối rỗng.
    expect(renderWith(Component, { cta: {}, cta2: { target: { kind: 'page', pageId: 'p1' } }, text: '<script>x</script>' }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith(Component, {}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('text sanitize theo profile manifest (inline): lọc <script> và thẻ ngoài profile', () => {
    expect(manifest.props.text.profile).toBe('inline');
    const { container } = renderWith(Component, {
      heading: 'Đặt lịch',
      text: '<h2>Lớn</h2><strong>Đậm</strong><script>alert(1)</script><img src="x" onerror="alert(1)">',
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img[onerror]')).toBeNull();
    expect(container.querySelector('h2')?.textContent).toBe('Đặt lịch'); // chỉ tiêu đề khối, <h2> trong text bị lọc
    expect(container.querySelector('strong')?.textContent).toBe('Đậm');
    expect(container.textContent).toContain('Lớn');
  });

  it('hai nút qua ctx.resolveUrl theo đúng thứ tự cta rồi cta2', () => {
    const { container } = renderWith(
      Component,
      {
        heading: 'Đặt lịch',
        cta: { label: 'Đặt lịch', target: { kind: 'page', pageId: 'p1' } },
        cta2: { label: 'Nhắn Zalo', target: { kind: 'external', url: 'https://zalo.me/1' } },
      },
      { resolveUrl },
    );
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(2);
    expect(anchors[0]?.getAttribute('href')).toBe('/p/p1');
    expect(anchors[0]?.textContent).toBe('Đặt lịch');
    expect(anchors[1]?.getAttribute('href')).toBe('#x');
    expect(anchors[1]?.textContent).toBe('Nhắn Zalo');
  });

  it('nút không có label ⇒ ẩn (cả cta và cta2); có label mà không target ⇒ href "#"', () => {
    const { container } = renderWith(
      Component,
      { heading: 'Đặt lịch', cta: { target: { kind: 'page', pageId: 'p1' } }, cta2: { label: 'Gọi ngay' } },
      { resolveUrl },
    );
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]?.textContent).toBe('Gọi ngay');
    expect(anchors[0]?.getAttribute('href')).toBe('#');
  });

  it('chỉ có cta2 (không heading, không cta) vẫn hiện khối và nút', () => {
    const { container } = renderWith(Component, { cta2: { label: 'Nhắn Zalo', target: { kind: 'page', pageId: 'p2' } } }, { resolveUrl });
    const anchors = container.querySelectorAll('a');
    expect(anchors).toHaveLength(1);
    expect(anchors[0]?.getAttribute('href')).toBe('/p/p2');
  });
});

describe.each(VARIANTS)('%s — kiểu nút', (_key, Component) => {
  it('nút hiện đầu tiên là nút chính (kể cả khi chỉ có cta2); nút sau chỉ có viền', () => {
    // Nút là primitive `Button` (WEBSITE-011 T5): solid nền `--vs-btn-bg`/`--vs-accent`, outline chỉ có viền.
    const SOLID = 'bg-[var(--vs-btn-bg,';
    const only = renderWith(Component, { heading: 'x', cta2: { label: 'Nhắn Zalo' } }).container.querySelectorAll('a');
    expect(only).toHaveLength(1);
    expect(only[0]?.className).toContain(SOLID);
    const both = renderWith(Component, { heading: 'x', cta: { label: 'A' }, cta2: { label: 'B' } }).container.querySelectorAll('a');
    expect(both[0]?.className).toContain(SOLID);
    expect(both[1]?.className).not.toContain(SOLID);
    expect(both[1]?.className).toContain('border');
  });
});

describe('CtaBand01 — nền màu theme', () => {
  it('nền primary; bỏ qua image (không thuộc usesProps của 01)', () => {
    const calls: string[] = [];
    const { container } = renderWith(
      CtaBand01,
      { heading: 'Đặt lịch', image: { imageId: 'img-1' } },
      { resolveImage: (id) => (calls.push(id), `/media/${id}`) },
    );
    expect(calls).toEqual([]);
    expect(container.querySelector('img')).toBeNull();
    // Dải màu là thẻ bên trong khung BlockShell (WEBSITE-010 #124): gốc là khung, nền khung trống = trong suốt.
    const band = container.querySelector('[data-vs-container] > div') as HTMLElement;
    expect(band.getAttribute('style')).toContain('--vs-color-primary');
    expect((container.firstElementChild as HTMLElement).getAttribute('style') ?? '').not.toContain('background-color');
  });

  it('dải nền primary là khung màu (#129): đặt bộ màu chữ/nút theo on-primary để chữ và nút đọc được', () => {
    const { container } = renderWith(CtaBand01, { heading: 'Đặt lịch', cta: { label: 'Đặt lịch' } });
    const band = container.querySelector('[data-vs-band]') as HTMLElement;
    for (const v of ['--vs-color-text', '--vs-color-text-muted', '--vs-accent', '--vs-on-accent', '--vs-accent-ink']) {
      expect(band.style.getPropertyValue(v)).not.toBe('');
    }
    expect(band.style.getPropertyValue('--vs-color-text')).toContain('--vs-color-on-primary');
    expect(band.style.getPropertyValue('--vs-accent')).toContain('--vs-color-accent-on-primary');
  });
});

describe('CtaBand02 — ảnh nền', () => {
  it('dải ảnh là khung trên ảnh: chữ và mực accent trắng (nút outline/underline đọc được), nút solid giữ primary (T5 fix)', () => {
    const { container } = renderWith(CtaBand02, {
      heading: 'Thư giãn',
      image: { imageId: 'img-1' },
      cta: { label: 'Đặt lịch' },
      cta2: { label: 'Gọi' },
    });
    const band = container.querySelector('[data-vs-band]') as HTMLElement;
    expect(band.style.getPropertyValue('--vs-accent-ink')).toBe('#ffffff');
    expect(band.style.getPropertyValue('--vs-color-text')).toBe('#ffffff');
    expect(band.style.getPropertyValue('--vs-accent')).toContain('--vs-color-primary');
    expect(band.style.getPropertyValue('--vs-on-accent')).toContain('--vs-color-background');
    expect(band.querySelectorAll('a')).toHaveLength(2);
  });

  it('ảnh qua ctx.resolveImage đúng preset manifest, alt lấy từ ảnh', () => {
    const calls: [string, string][] = [];
    const resolveImage: RenderContextValue['resolveImage'] = (id, preset) => {
      calls.push([id, preset]);
      return `/media/${id}`;
    };
    const { container } = renderWith(CtaBand02, { heading: 'Thư giãn', image: { imageId: 'img-1', alt: 'Phòng trị liệu' } }, { resolveImage });
    expect(calls).toEqual([['img-1', manifest.props.image.preset]]);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/media/img-1');
    expect(img?.getAttribute('alt')).toBe('Phòng trị liệu');
  });

  it('không có ảnh ⇒ về nền màu như CtaBand01', () => {
    const props: CtaBandProps = { heading: 'Đặt lịch', cta: { label: 'Đặt lịch' } };
    const two = renderWith(CtaBand02, props).container.innerHTML;
    const one = renderWith(CtaBand01, props).container.innerHTML;
    expect(two).toBe(one);
    expect(two).not.toContain('<img');
  });
});
