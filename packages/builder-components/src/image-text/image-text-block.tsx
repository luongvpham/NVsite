import { colorVar, headingFontVar, radiusVar } from '@vsite/theme-engine';
import type { ImageTextProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Ảnh và chữ';

/** Một preset cho cả hai variant (plan G3) — khớp manifest `image.preset` (CLAUDE.md package, invariant 7). */
const IMAGE_PRESET = '1200x1200,inside';

/**
 * Khung chung của ImageText01/02. `fill`: ảnh phủ kín nửa khối (`object-cover`, ImageText02); không thì giữ tỉ lệ ảnh
 * (ImageText01). Không có tiêu đề, nội dung (sau sanitize) lẫn ảnh ⇒ khối rỗng (R1). Thiếu ảnh ⇒ chữ chiếm cả khối.
 */
export function ImageTextBlock({ heading, body, image, cta, imagePosition, fill, ...props }: ImageTextProps & { fill: boolean }) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const safeBody = body ? sanitizeRichText(body, 'basic').trim() : '';
  if (!heading && !safeBody && !image) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const imageUrl = image ? ctx.resolveImage(image.imageId, IMAGE_PRESET) : null;
  const ctaHref = cta?.target ? ctx.resolveUrl(cta.target) : undefined;
  const mediaOrder = imagePosition === 'right' ? 'md:order-last' : '';

  return (
    <BlockShell {...shell}>
      <div className={`grid items-center gap-6 ${imageUrl ? 'md:grid-cols-2' : ''}`} style={{ color: colorVar('text') }}>
        {imageUrl ? (
          <div data-media className={`${fill ? 'relative min-h-[320px] self-stretch' : ''} ${mediaOrder}`.trim()}>
            <img
              src={imageUrl}
              alt={image?.alt ?? heading ?? ''}
              className={fill ? 'absolute inset-0 h-full w-full object-cover' : 'h-auto w-full'}
              style={{ borderRadius: radiusVar }}
              loading="lazy"
            />
          </div>
        ) : null}
        <div>
          {heading ? (
            <h2 className="mb-4 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
              {heading}
            </h2>
          ) : null}
          {safeBody ? (
            // HTML đã sanitize theo profile 'basic' (khớp manifest `body.profile`).
            <div className="space-y-3" dangerouslySetInnerHTML={{ __html: safeBody }} />
          ) : null}
          {cta?.label ? (
            <a
              href={ctaHref ?? '#'}
              className="mt-6 inline-block px-4 py-2"
              style={{ backgroundColor: colorVar('primary'), color: colorVar('background'), borderRadius: radiusVar }}
            >
              {cta.label}
            </a>
          ) : null}
        </div>
      </div>
    </BlockShell>
  );
}
