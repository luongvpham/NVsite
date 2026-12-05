import { colorVar, headingFontVar, radiusVar } from '@vsite/theme-engine';
import type { CSSProperties } from 'react';
import type { CtaBandProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

type CtaButton = NonNullable<CtaBandProps['cta']>;

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Dải kêu gọi hành động';

/** Khớp manifest `image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
const IMAGE_PRESET = '1600x600,cover';

/**
 * Khung chung của CtaBand01/02. Có `image` (chỉ CtaBand02 truyền) ⇒ ảnh nền phủ lớp tối, chữ trắng; không có ⇒ nền màu
 * primary của theme (CtaBand01, và CtaBand02 thiếu ảnh lùi về đúng giao diện này).
 * Nút không có `label` bị ẩn (cả `cta` và `cta2`), nút hiện đầu tiên là nút chính; không có tiêu đề, mô tả (sau sanitize) lẫn nút nào ⇒ khối rỗng (R1).
 */
export function CtaBandBlock({ heading, text, cta, cta2, image, ...props }: CtaBandProps) {
  const ctx = useRenderContext();
  const shell = { ...shellOf(props), defaultMaxWidth: 'full' as const };
  const safeText = text ? sanitizeRichText(text, 'inline').trim() : '';
  const buttons = [cta, cta2].filter((b): b is CtaButton => Boolean(b?.label));
  if (!heading && !safeText && buttons.length === 0) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const imageUrl = image ? ctx.resolveImage(image.imageId, IMAGE_PRESET) : null;
  const bandStyle: CSSProperties = imageUrl
    ? { borderRadius: radiusVar }
    : { backgroundColor: colorVar('primary'), color: colorVar('background'), borderRadius: radiusVar };

  // Dải màu/ảnh là thẻ BÊN TRONG khung: nền `primary` của variant khác prop `background` của khung (trống = trong suốt,
  // Q1), nên giữ padding trong của dải để chữ không dính mép màu.
  return (
    <BlockShell {...shell}>
      <div className={`relative overflow-hidden px-6 py-12 text-center ${imageUrl ? 'text-white' : ''}`.trim()} style={bandStyle}>
        {imageUrl ? (
          <>
            <img src={imageUrl} alt={image?.alt ?? ''} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-black" style={{ opacity: 0.45 }} />
          </>
        ) : null}
        <div className="relative mx-auto max-w-2xl">
          {heading ? (
            <h2 className="text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
              {heading}
            </h2>
          ) : null}
          {safeText ? (
            // HTML đã sanitize theo profile 'inline' (khớp manifest `text.profile`).
            <p className="mt-2" dangerouslySetInnerHTML={{ __html: safeText }} />
          ) : null}
          {buttons.length > 0 ? (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {buttons.map((button, i) => (
                <a
                  key={i}
                  href={button.target ? ctx.resolveUrl(button.target) : '#'}
                  className="inline-block px-5 py-2 font-medium"
                  style={buttonStyle(i === 0, Boolean(imageUrl))}
                >
                  {button.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </BlockShell>
  );
}

/** Nút hiện đầu tiên là nút chính (kể cả khi chỉ có `cta2`). Nút chính nổi trên nền (nền màu ⇒ nút màu nền chữ primary; ảnh ⇒ nút primary); nút phụ chỉ có viền theo màu chữ. */
function buttonStyle(primary: boolean, onImage: boolean): CSSProperties {
  if (!primary) return { border: '1px solid currentColor', borderRadius: radiusVar };
  return onImage
    ? { backgroundColor: colorVar('primary'), color: colorVar('background'), borderRadius: radiusVar }
    : { backgroundColor: colorVar('background'), color: colorVar('primary'), borderRadius: radiusVar };
}
