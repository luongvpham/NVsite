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
    expect(out).toContain('bg-[var(--vs-accent,var(--vs-color-primary,#7c3aed))]');
    expect(out).toContain('text-[var(--vs-on-accent,var(--vs-color-background,#ffffff))]');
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
    expect(first).toContain('bg-[var(--vs-accent,');
    expect(second).not.toContain('bg-[var(--vs-accent,');
    expect(second).toContain('border-current');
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

  it('Text tone muted ⇒ text-vs-text-muted', () => {
    expect(html(<Text tone="muted">x</Text>)).toContain('text-vs-text-muted');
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

  it('Card: viền/nền/bo góc/bóng từ theme', () => {
    const out = html(<Card>x</Card>);
    for (const c of ['border-vs-border', 'bg-vs-surface', 'rounded-vs', 'shadow-vs'])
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
