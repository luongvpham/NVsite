import { colorVar, headingFontVar, radiusVar, shadowVar } from '@vsite/theme-engine';
import type { ReactNode } from 'react';
import { SERVICE_IMAGE_PRESET, serviceImageDerivative } from '../binding/images';
import type { BindingImage, BindingService, BindingServiceGroup } from '../binding/types';
import { useRenderContext } from '../context';
import { formatServicePrice } from '../service-price';

/** Khung gợi ý ở editor/preview khi khối chưa có dữ liệu (#121). Site công khai không render khối rỗng. */
export function EmptyBindingHint({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="border border-dashed p-6 text-center text-sm"
      style={{ borderColor: colorVar('border'), borderRadius: radiusVar, color: colorVar('textMuted') }}
    >
      {children}
    </div>
  );
}

export function DraftBadge() {
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs"
      style={{ backgroundColor: colorVar('border'), color: colorVar('text'), borderRadius: radiusVar }}
    >
      Nháp
    </span>
  );
}

/** Ảnh qua `ctx.resolveImage` (#88) bằng id phái sinh đúng preset; không có phái sinh ⇒ không ảnh. */
export function useBindingImageUrl(image: BindingImage | null | undefined): string | null {
  const ctx = useRenderContext();
  const derivative = serviceImageDerivative(image);
  return derivative ? ctx.resolveImage(derivative.id, SERVICE_IMAGE_PRESET) : null;
}

function cardStyle() {
  return {
    borderColor: colorVar('border'),
    backgroundColor: colorVar('surface'),
    borderRadius: radiusVar,
    boxShadow: shadowVar,
  } as const;
}

/** Link tới trang chi tiết nếu trang còn trong snapshot/danh sách trang (resolveUrl ra `#` ⇒ bỏ link). */
export function useServiceHref(detailPage: BindingService['detailPage'] | undefined): string | null {
  const ctx = useRenderContext();
  if (!detailPage) return null;
  const href = ctx.resolveUrl({ kind: 'page', pageId: detailPage.pageId });
  return href === '#' ? null : href;
}

export function ServiceCard({ service, showPrice }: { service: BindingService; showPrice: boolean }) {
  const imageUrl = useBindingImageUrl(service.image);
  const href = useServiceHref(service.detailPage);
  const price = showPrice ? formatServicePrice(service.priceFrom, service.priceTo) : null;

  const title = (
    <h3 className="text-lg font-semibold" style={{ fontFamily: headingFontVar }}>
      {href ? (
        <a href={href} className="hover:underline">
          {service.name}
        </a>
      ) : (
        service.name
      )}
    </h3>
  );

  return (
    <article className="border p-4" style={cardStyle()} data-service-id={service.id}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={service.image?.altText ?? service.name}
          className="aspect-[4/3] w-full object-cover"
          style={{ borderRadius: radiusVar }}
          loading="lazy"
        />
      ) : null}
      <div className={imageUrl ? 'mt-3' : undefined}>
        {title}
        {service.status === 'Draft' ? <DraftBadge /> : null}
        {price ? <p className="mt-1 font-medium">{price}</p> : null}
        {showPrice && service.priceNote ? <p className="text-sm">{service.priceNote}</p> : null}
        {service.shortDescription ? <p className="mt-2 text-sm">{service.shortDescription}</p> : null}
      </div>
    </article>
  );
}

export function GroupCard({ group }: { group: BindingServiceGroup }) {
  const imageUrl = useBindingImageUrl(group.image);
  return (
    <article className="border p-4" style={cardStyle()} data-group-id={group.id}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={group.image?.altText ?? group.name}
          className="aspect-[4/3] w-full object-cover"
          style={{ borderRadius: radiusVar }}
          loading="lazy"
        />
      ) : null}
      <h3 className={`text-lg font-semibold ${imageUrl ? 'mt-3' : ''}`} style={{ fontFamily: headingFontVar }}>
        {group.name}
      </h3>
      {group.description ? <p className="mt-2 text-sm">{group.description}</p> : null}
    </article>
  );
}
