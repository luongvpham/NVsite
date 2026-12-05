import { colorVar, headingFontVar, radiusVar, shadowVar } from '@vsite/theme-engine';
import type { ServiceHighlightProps } from '../../generated/component-types';
import { isResolvedEmpty, resolveBinding } from '../binding/resolve-binding';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';
import { formatServicePrice } from '../service-price';
import { DraftBadge, useBindingImageUrl, useServiceHref } from '../service-grid/service-card';
import { BlockShell, PROSE } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { HintFrame } from '../shared/empty-block-hint';

/**
 * ServiceHighlight01 — làm nổi một dịch vụ (`source.serviceId`). Thiếu serviceId / dịch vụ đã xoá hoặc ẩn
 * ⇒ site công khai trả `null`; editor hiện khung gợi ý (#121).
 */
export default function ServiceHighlight01({ source, ...props }: ServiceHighlightProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  // Thiếu serviceId ⇒ rỗng; không để resolver rơi về nhánh "tất cả dịch vụ" của Grid.
  const resolved = resolveBinding(source?.serviceId ? source : null, ctx.bindingData, { shopId: '', locale: ctx.locale });
  const service = resolved.source === 'Service' ? resolved.services[0] : undefined;
  const imageUrl = useBindingImageUrl(service?.image);
  const href = useServiceHref(service?.detailPage);

  if (!service || isResolvedEmpty(resolved)) {
    return (
      <EditorOnlyShell shell={shell}>
        <HintFrame>
          {source?.serviceId
            ? 'Dịch vụ được chọn không còn hiển thị (đã xoá hoặc ẩn).'
            : 'Chọn một dịch vụ để làm nổi bật.'}
        </HintFrame>
      </EditorOnlyShell>
    );
  }

  const price = formatServicePrice(service.priceFrom, service.priceTo);
  const safeDescription = service.description ? sanitizeRichText(service.description, 'basic') : '';

  return (
    <BlockShell {...shell}>
      <div
        className="grid gap-6 border p-6 md:grid-cols-2"
        style={{
          borderColor: colorVar('border'),
          backgroundColor: colorVar('surface'),
          borderRadius: radiusVar,
          boxShadow: shadowVar,
        }}
        data-service-id={service.id}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={service.image?.altText ?? service.name}
            className="aspect-[4/3] w-full object-cover"
            style={{ borderRadius: radiusVar }}
            loading="lazy"
          />
        ) : null}
        <div>
          <h2 className="text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
            {service.name}
          </h2>
          {service.status === 'Draft' ? <DraftBadge /> : null}
          {price ? <p className="mt-2 font-medium">{price}</p> : null}
          {service.priceNote ? <p className="text-sm">{service.priceNote}</p> : null}
          {service.durationMinutes ? <p className="text-sm">Thời lượng: {service.durationMinutes} phút</p> : null}
          {service.shortDescription ? <p className="mt-3">{service.shortDescription}</p> : null}
          {safeDescription ? (
            // HTML đã sanitize theo profile 'basic' (BE khi ghi + sanitizeRichText ở render, #67).
            <div {...PROSE} className={`mt-3 ${PROSE.className}`} dangerouslySetInnerHTML={{ __html: safeDescription }} />
          ) : null}
          {href ? (
            <a
              href={href}
              className="mt-4 inline-block px-4 py-2"
              style={{ backgroundColor: colorVar('primary'), color: colorVar('background'), borderRadius: radiusVar }}
            >
              Xem chi tiết
            </a>
          ) : null}
        </div>
      </div>
    </BlockShell>
  );
}
