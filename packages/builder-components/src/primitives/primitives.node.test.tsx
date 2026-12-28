// @vitest-environment node
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mutedOnVar, onColorVar } from '@vsite/theme-engine';
import { describe, expect, it } from 'vitest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import {
  Badge,
  BlockHeader,
  Button,
  ButtonGroup,
  Card,
  ChromeShell,
  Container,
  Eyebrow,
  Grid,
  Heading,
  Media,
  Overlay,
  RichText,
  Stack,
  Text,
} from './index';

/**
 * Primitives khung giao diện (WEBSITE-010 T2, #124, #125). Render ở Node: SSR được (#23), không `window`/`document`.
 * Link/ảnh chỉ qua `useRenderContext()` (invariant 8) — test dùng ctx mock.
 */
const ctx: Partial<RenderContextValue> = {
  resolveUrl: (link) => (link.kind === 'external' ? `RESOLVED:${link.url}` : 'RESOLVED:#'),
  resolveImage: (imageId, preset) => `/img/${imageId}?${preset}`,
};
const html = (el: ReactElement, extra: Partial<RenderContextValue> = {}): string =>
  renderToStaticMarkup(
    <RenderContextProvider value={{ ...ctx, ...extra }}>{el}</RenderContextProvider>,
  );

/** Giống `theme-vars.node.test.tsx`: class màu của preset TĨNH (chrome portal) — component builder không được dùng. */
const STATIC_CHROME_CLASSES =
  /\b(bg-primary|text-primary-foreground|text-muted-foreground|bg-muted|border-border|bg-white|text-black|bg-background|text-foreground)\b/;
/** Mốc viewport (`md:`, `lg:`…) — layout trong khối phải theo bề rộng khối (container query), không theo cửa sổ (R5). */
const VIEWPORT_VARIANT = /(?:^|[\s"])(?:sm|md|lg|xl|2xl):/;

describe('Grid — container query (A7)', () => {
  it.each([
    [1, ['grid-cols-1'], ['@xl:']],
    [2, ['grid-cols-1', '@xl:grid-cols-2'], ['@3xl:']],
    [3, ['grid-cols-1', '@xl:grid-cols-2', '@3xl:grid-cols-3'], []],
    [4, ['grid-cols-1', '@xl:grid-cols-2', '@5xl:grid-cols-4'], []],
    [5, ['@xl:grid-cols-2', '@3xl:grid-cols-3', '@5xl:grid-cols-5'], []],
    [6, ['@xl:grid-cols-2', '@3xl:grid-cols-3', '@5xl:grid-cols-6'], []],
  ] as const)('cols=%i', (cols, has, hasNot) => {
    const out = html(
      <Grid cols={cols}>
        <i />
      </Grid>,
    );
    for (const c of has) expect(out).toContain(c);
    for (const c of hasNot) expect(out).not.toContain(c);
    expect(out).not.toMatch(VIEWPORT_VARIANT);
  });

  it('cols lạ ⇒ như 3', () => {
    expect(
      html(
        <Grid cols={9 as 3}>
          <i />
        </Grid>,
      ),
    ).toContain('@3xl:grid-cols-3');
  });
});

describe('Button', () => {
  it('không label (hoặc chỉ khoảng trắng) ⇒ không render', () => {
    expect(html(<Button />)).toBe('');
    expect(html(<Button label="   " />)).toBe('');
  });

  it('có target ⇒ href từ ctx.resolveUrl', () => {
    const out = html(
      <Button label="Đặt lịch" target={{ kind: 'external', url: 'https://vsite.vn' }} />,
    );
    expect(out).toContain('href="RESOLVED:https://vsite.vn"');
    expect(out).toContain('Đặt lịch');
  });

  it('không target ⇒ href="#"', () => {
    expect(html(<Button label="Đặt lịch" />)).toContain('href="#"');
  });

  it('cao tối thiểu 44px (min-h-11), mọi variant/size', () => {
    for (const variant of ['solid', 'outline', 'inverse'] as const) {
      for (const size of ['md', 'lg'] as const) {
        expect(html(<Button label="A" variant={variant} size={size} />)).toMatch(/min-h-1[12]/);
      }
    }
  });

  it('solid: nền = --vs-accent (khung có nền đặt), rơi về primary; chữ = --vs-on-accent, rơi về background (#129, R1)', () => {
    const out = html(<Button label="A" variant="solid" />);
    // Bọc trong biến recipe `--vs-btn-bg`/`--vs-btn-fg` (WEBSITE-011 T4) — không phong cách thì rơi về đúng chuỗi cũ.
    expect(out).toContain('bg-[var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,#7c3aed)))]');
    expect(out).toContain('text-[var(--vs-btn-fg,var(--vs-on-accent,var(--vs-color-background,#ffffff)))]');
    expect(out).not.toContain('bg-vs-primary');
  });

  it('inverse: nền background, chữ = on-background (không phải --vs-color-text đã bị khung tô đè) (#129)', () => {
    const out = html(<Button label="A" variant="inverse" />);
    expect(out).toContain('bg-vs-background');
    expect(out).toContain('text-[var(--vs-color-on-background,#111827)]');
  });

  it('ButtonGroup bỏ nút không label; không còn nút ⇒ không render', () => {
    expect(html(<ButtonGroup buttons={[{ label: '' }, undefined, {}]} />)).toBe('');
    const out = html(<ButtonGroup buttons={[{ label: 'Một' }, { label: '' }, { label: 'Hai' }]} />);
    expect(out.match(/<a /g)).toHaveLength(2);
  });

  it('ButtonGroup: nút đầu solid, nút sau outline', () => {
    const out = html(<ButtonGroup buttons={[{ label: 'Một' }, { label: 'Hai' }]} />);
    const [first, second] = out.match(/<a [^>]*>/g) ?? [];
    expect(first).toContain('bg-[var(--vs-btn-bg,var(--vs-accent,');
    expect(second).not.toContain('bg-[var(--vs-btn-bg,');
    expect(second).toContain('border-[color:var(--vs-btn-line,currentColor)]');
  });

  it("ButtonGroup align='center' ⇒ hàng nút căn giữa cả khi xuống dòng; mặc định không", () => {
    const buttons = [{ label: 'Một' }, { label: 'Hai' }];
    const groupClass = (out: string) => /^<div class="([^"]*)"/.exec(out)?.[1] ?? '';
    expect(groupClass(html(<ButtonGroup buttons={buttons} align="center" />))).toContain('justify-center');
    expect(groupClass(html(<ButtonGroup buttons={buttons} />))).not.toContain('justify-center');
  });
});

describe('Media', () => {
  it('thiếu ảnh ⇒ site không render', () => {
    expect(html(<Media preset="800x600,cover" />)).toBe('');
  });

  it('thiếu ảnh ⇒ editor hiện ô placeholder', () => {
    const out = html(<Media preset="800x600,cover" ratio="4/3" />, { editing: true });
    expect(out).toContain('data-vs-media-placeholder');
    expect(out).toContain('aspect-4/3');
  });

  it('có ảnh ⇒ src qua ctx.resolveImage(imageId, preset), alt giữ nguyên', () => {
    const out = html(<Media image={{ imageId: 'abc', alt: 'Phòng spa' }} preset="800x600,cover" />);
    expect(out).toContain('src="/img/abc?800x600,cover"');
    expect(out).toContain('alt="Phòng spa"');
  });

  it('mặc định tải lười; priority ⇒ tải ngay, ưu tiên cao (ảnh đầu trang, LCP)', () => {
    const lazy = html(<Media image={{ imageId: 'abc' }} preset="800x600,cover" />);
    expect(lazy).toContain('loading="lazy"');
    expect(lazy).not.toContain('fetchpriority');
    const eager = html(<Media image={{ imageId: 'abc' }} preset="800x600,cover" priority />);
    expect(eager).toContain('loading="eager"');
    expect(eager).toContain('fetchPriority="high"');
  });

  it("ratio='fill' ⇒ phủ toàn khung cha (lớp nền của BlockShell)", () => {
    expect(
      html(<Media image={{ imageId: 'abc' }} preset="1600x900,cover" ratio="fill" />),
    ).toContain('absolute inset-0');
  });

  it("ratio='auto' ⇒ giữ tỉ lệ gốc của ảnh (không aspect, không cắt), vẫn theo khung recipe", () => {
    const out = html(<Media image={{ imageId: 'abc' }} preset="1200x1200,inside" ratio="auto" />);
    expect(out).not.toMatch(/aspect-/);
    expect(out).not.toContain('object-cover');
    expect(out).toContain('h-auto w-full');
    expect(out).toContain('--vs-media-radius');
  });

  it("ratio='stretch' ⇒ cao theo ô cha (tối thiểu 20rem), ảnh phủ kín bằng object-cover, vẫn theo khung recipe", () => {
    const out = html(<Media image={{ imageId: 'abc' }} preset="1200x1200,inside" ratio="stretch" />);
    expect(out).toContain('min-h-80');
    expect(out).toContain('absolute inset-0 h-full w-full object-cover');
    expect(out).toContain('--vs-media-radius');
  });
});

describe('BlockHeader + typography', () => {
  it('tất cả trống ⇒ không render', () => {
    expect(html(<BlockHeader />)).toBe('');
    expect(html(<BlockHeader heading="  " eyebrow="" intro="<p></p>" />)).toBe('');
  });

  it('intro chứa <script> bị sanitize (profile inline)', () => {
    const out = html(
      <BlockHeader heading="Tiêu đề" intro={'<strong>đậm</strong><script>alert(1)</script>'} />,
    );
    expect(out).toContain('<strong>đậm</strong>');
    expect(out).not.toContain('<script');
  });

  it('heading mặc định là <h2>', () => {
    expect(html(<BlockHeader heading="Tiêu đề" />)).toMatch(/<h2[^>]*>Tiêu đề<\/h2>/);
  });

  it('Heading có overflow-wrap:anywhere và text-balance; size map sang text-vs-*', () => {
    const out = html(
      <Heading level={1} size="display">
        Ở Ặ Ỷ
      </Heading>,
    );
    expect(out).toMatch(/^<h1/);
    expect(out).toContain('wrap-anywhere');
    expect(out).toContain('text-balance');
    expect(out).toContain('text-vs-display');
    expect(out).toContain('font-vs-heading');
    expect(out).not.toContain('overflow-hidden');
  });

  it('Heading level lạ ⇒ h2', () => {
    expect(html(<Heading level={9 as 2}>x</Heading>)).toMatch(/^<h2/);
  });

  it('Text tone muted ⇒ màu text-muted (qua biến recipe --vs-muted-color, T4)', () => {
    expect(html(<Text tone="muted">x</Text>)).toContain('var(--vs-color-text-muted,#6b7280)');
  });

  it('RichText sanitize theo profile; rỗng sau sanitize ⇒ không render', () => {
    expect(html(<RichText html="<script>x</script>" profile="inline" />)).toBe('');
    expect(html(<RichText html="<p>a</p><iframe></iframe>" profile="basic" />)).toContain(
      '<p>a</p>',
    );
    expect(html(<RichText html="<p>a</p><iframe></iframe>" profile="basic" />)).not.toContain(
      'iframe',
    );
  });

  it('Eyebrow trống ⇒ không render', () => {
    expect(html(<Eyebrow>{'  '}</Eyebrow>)).toBe('');
    expect(html(<Eyebrow>Mới</Eyebrow>)).toContain('Mới');
  });
});

describe('Overlay (R8)', () => {
  it('opacity kẹp 0–80; luôn có gradient tối thiểu dưới chữ', () => {
    expect(html(<Overlay opacity={200} />)).toContain('opacity:0.8');
    const zero = html(<Overlay opacity={0} />);
    expect(zero).toContain('opacity:0');
    expect(zero).toContain('bg-linear-to-t');
  });

  it('opacity không phải số ⇒ 35', () => {
    expect(html(<Overlay opacity={Number.NaN} />)).toContain('opacity:0.35');
  });
});

describe('Container / Stack / Card / Badge / ChromeShell', () => {
  it('Media ratio="circle": khung vuông bo tròn, ảnh phủ kín (WEBSITE-014)', () => {
    const out = html(<Media image={{ imageId: 'abc' }} preset="800x600,cover" ratio="circle" />);
    for (const c of ['aspect-square', 'rounded-full', 'object-cover']) expect(out).toContain(c);
    expect(out).not.toContain('--vs-media-radius');
  });

  it('Card elevate: đổ bóng khi trỏ/focus, tắt chuyển động khi giảm chuyển động; mặc định tắt (WEBSITE-014)', () => {
    expect(html(<Card>x</Card>)).not.toContain('hover:');
    const out = html(<Card elevate>x</Card>);
    for (const c of ['hover:[box-shadow:', 'focus-within:[box-shadow:', 'transition-shadow', 'motion-reduce:transition-none'])
      expect(out).toContain(c);
  });

  it('Container mặc định xl + gutter', () => {
    const out = html(<Container>x</Container>);
    expect(out).toContain('max-w-(--vs-content-xl)');
    expect(out).toContain('px-(--vs-gutter)');
  });

  it('Container gutter=false, width=full', () => {
    const out = html(
      <Container width="full" gutter={false}>
        x
      </Container>,
    );
    expect(out).not.toContain('max-w-');
    expect(out).not.toContain('px-(--vs-gutter)');
  });

  it('Stack gap ⇒ --vs-stack-*', () => {
    expect(html(<Stack gap="lg">x</Stack>)).toContain('gap-(--vs-stack-lg)');
  });

  it('Card: viền/nền/bo góc/bóng từ theme (viền/bo góc/bóng qua biến recipe, fallback = theme — T4)', () => {
    const out = html(<Card>x</Card>);
    for (const c of ['var(--vs-color-border,#e5e7eb)', 'bg-vs-surface', 'var(--vs-radius,0.5rem)', 'var(--vs-shadow,'])
      expect(out).toContain(c);
  });

  it('Card nền surface ⇒ đặt lại bộ màu chữ theo on-surface (thẻ trong khung nền primary vẫn đọc được, #129)', () => {
    const out = html(<Card>x</Card>);
    expect(out).toContain(`--vs-color-text:${onColorVar('surface')}`);
    expect(out).toContain(`--vs-color-text-muted:${mutedOnVar('surface')}`);
    expect(out).toContain('--vs-accent:');
    expect(out).toContain('color:var(--vs-color-text)');
  });

  it('Badge mặc định (nền surface) cũng đặt lại màu chữ theo on-surface', () => {
    expect(html(<Badge>x</Badge>)).toContain(`--vs-color-text:${onColorVar('surface')}`);
  });

  it('ChromeShell: header + Container mặc định', () => {
    const out = html(<ChromeShell as="footer">x</ChromeShell>);
    expect(out).toMatch(/^<footer/);
    expect(out).toContain('max-w-(--vs-content-xl)');
    expect(out).toContain('px-(--vs-gutter)');
  });
});

describe('không primitive nào ra class chrome tĩnh hay mốc viewport', () => {
  const all = html(
    <>
      <Container>
        <Stack>
          <BlockHeader eyebrow="Mới" heading="Tiêu đề" intro="Giới thiệu" align="center" />
          <Grid cols={3}>
            <Card interactive>
              <Media image={{ imageId: 'a' }} preset="800x600,cover" />
              <Heading level={3}>Thẻ</Heading>
              <Text>Mô tả</Text>
              <Badge tone="primary">Hot</Badge>
              <Badge>Thường</Badge>
            </Card>
          </Grid>
          <ButtonGroup buttons={[{ label: 'Một' }, { label: 'Hai' }]} />
          <Button label="Ba" variant="inverse" size="lg" />
          <Overlay opacity={40} />
        </Stack>
      </Container>
      <ChromeShell as="header">h</ChromeShell>
    </>,
  );

  it('không class chrome', () => {
    expect(all).not.toMatch(STATIC_CHROME_CLASSES);
  });

  it('không md:/lg: trong layout', () => {
    expect(all).not.toMatch(VIEWPORT_VARIANT);
  });
});

/**
 * Recipe phong cách (WEBSITE-011 T4, #128): primitive đọc biến recipe `--vs-*` do `recipes.css` đặt theo `data-vs-*` ở gốc
 * trang. Không có phong cách ⇒ biến chưa đặt ⇒ fallback NGAY TẠI CHỖ DÙNG = đúng giá trị cũ (R1); không mặc định ở `:root` (R2).
 */
describe('recipe: primitive đọc biến recipe, fallback = giá trị cũ (R1, R2)', () => {
  const cls = (out: string): string => out.match(/class="([^"]*)"/)?.[1] ?? '';

  it('Heading: weight 600 (font-semibold cũ), không đổi hoa, tracking normal', () => {
    const c = cls(html(<Heading level={2}>x</Heading>));
    expect(c).toContain('[font-weight:var(--vs-heading-weight,600)]');
    expect(c).toContain('[text-transform:var(--vs-heading-case,none)]');
    expect(c).toContain('[letter-spacing:var(--vs-heading-tracking,normal)]');
    expect(c).not.toContain('font-semibold');
  });

  it('Button: bo góc/nền/chữ/viền/đệm/gạch chân qua --vs-btn-*, fallback = class cũ', () => {
    const solid = cls(html(<Button label="A" variant="solid" />));
    expect(solid).toContain('rounded-[var(--vs-btn-radius,var(--vs-radius,0.5rem))]');
    expect(solid).toContain('bg-[var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,#7c3aed)))]');
    expect(solid).toContain('text-[var(--vs-btn-fg,var(--vs-on-accent,var(--vs-color-background,#ffffff)))]');
    expect(solid).toContain('[box-shadow:var(--vs-btn-ring,none)]');
    expect(solid).toContain('px-[calc(1.25rem*var(--vs-btn-pad,1))]');
    expect(solid).toContain('[text-decoration-line:var(--vs-btn-decoration,none)]');
    expect(solid).not.toMatch(/\brounded-vs\b|\bpx-5\b/);
    expect(cls(html(<Button label="A" variant="solid" size="lg" />))).toContain('px-[calc(1.5rem*var(--vs-btn-pad,1))]');
    const outline = cls(html(<Button label="A" variant="outline" />));
    expect(outline).toContain('border-[color:var(--vs-btn-line,currentColor)]');
    expect(outline).toContain('rounded-[var(--vs-btn-radius,');
    // Nút trên ảnh: chỉ theo bo góc của recipe, giữ nền/đệm cũ.
    const inverse = cls(html(<Button label="A" variant="inverse" />));
    expect(inverse).toContain('rounded-[var(--vs-btn-radius,');
    expect(inverse).toContain('px-5');
    expect(inverse).not.toContain('--vs-btn-bg');
  });

  it('Card: viền/bóng/bo góc/đệm qua --vs-card-*, --vs-density; hover theo --vs-card-lift', () => {
    const c = cls(html(<Card interactive>x</Card>));
    expect(c).toContain('rounded-[var(--vs-card-radius,var(--vs-radius,0.5rem))]');
    expect(c).toContain('border-[color:var(--vs-card-border,var(--vs-color-border,#e5e7eb))]');
    expect(c).toContain('[box-shadow:var(--vs-card-shadow,var(--vs-shadow,0_1px_3px_rgb(0_0_0_/_0.08)))]');
    expect(c).toContain('p-[calc(1.25rem*var(--vs-density,1))]');
    expect(c).toContain('hover:translate-y-[var(--vs-card-lift,-0.125rem)]');
    expect(c).toContain('bg-vs-surface');
    expect(cls(html(<Card padding="lg">x</Card>))).toContain('p-[calc(1.75rem*var(--vs-density,1))]');
  });

  it('Media: bo góc qua --vs-media-radius, khung qua --vs-media-frame (cả ô giữ chỗ)', () => {
    for (const out of [
      html(<Media image={{ imageId: 'a' }} preset="800x600,cover" />),
      html(<Media preset="800x600,cover" />, { editing: true }),
    ]) {
      const c = cls(out);
      expect(c).toContain('rounded-[var(--vs-media-radius,var(--vs-radius,0.5rem))]');
      expect(c).toContain('[box-shadow:var(--vs-media-frame,none)]');
      expect(c).not.toMatch(/\brounded-vs\b/);
    }
    expect(cls(html(<Media image={{ imageId: 'a' }} preset="x" ratio="fill" />))).not.toContain('--vs-media-radius');
  });

  it('BlockHeader: luôn render phần trang trí aria-hidden, mặc định ẩn (display none); khoảng dưới theo --vs-density', () => {
    const out = html(<BlockHeader heading="Tiêu đề" />);
    const deco = /<span[^>]*data-vs-heading-deco=""[^>]*>/.exec(out)?.[0] ?? '';
    expect(deco).toContain('aria-hidden="true"');
    expect(deco).toContain('[display:var(--vs-heading-deco,none)]');
    expect(deco).toContain('[order:var(--vs-heading-deco-order,0)]');
    expect(deco).toContain('bg-[var(--vs-accent,var(--vs-color-primary,#7c3aed))]');
    expect(cls(out)).toContain('mb-[calc(var(--vs-stack-lg)*var(--vs-density,1))]');
  });

  it('Eyebrow: gạch trang trí (ornament) aria-hidden, mặc định ẩn', () => {
    const out = html(<Eyebrow>Mới</Eyebrow>);
    expect(out).toMatch(/<span aria-hidden="true" class="[^"]*\[display:var\(--vs-ornament-line,none\)\]/);
    expect(out).toContain('Mới');
  });

  it('chữ phụ (tone muted) qua --vs-muted-color, fallback = text-muted (contrast)', () => {
    expect(html(<Text tone="muted">x</Text>)).toContain('text-[var(--vs-muted-color,var(--vs-color-text-muted,#6b7280))]');
  });

  it('Card/Button: thời lượng chuyển động qua --vs-motion-duration, fallback 150ms (mặc định Tailwind)', () => {
    expect(cls(html(<Card interactive>x</Card>))).toContain('duration-[var(--vs-motion-duration,150ms)]');
    expect(cls(html(<Button label="A" />))).toContain('duration-[var(--vs-motion-duration,150ms)]');
  });
});
