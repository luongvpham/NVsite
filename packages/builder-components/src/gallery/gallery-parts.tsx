import { headingFontVar } from '@vsite/theme-engine';
import type { GalleryProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { EmptyBlockHint } from '../shared/empty-block-hint';

export type GalleryItem = NonNullable<GalleryProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Thư viện ảnh';

/** Item có gì để xem (ảnh hoặc chú thích). Item trống hoàn toàn chỉ vẽ một `<figure>` cao 0. */
export const galleryItemHasContent = (item: GalleryItem) => Boolean(item.image || item.caption?.trim());

export function GalleryHeading({ heading }: { heading: string | undefined }) {
  return heading ? (
    <h2 className="mb-4 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
      {heading}
    </h2>
  ) : null;
}

/**
 * Gallery không có item nào để xem (R1, WEBSITE-007 #2): site không render; editor giữ tiêu đề đã gõ và hiện khung gợi ý
 * bên dưới để khối có chiều cao, chọn và xoá được.
 */
export function GalleryEmpty({ heading }: { heading: string | undefined }) {
  const ctx = useRenderContext();
  if (!ctx.editing) return null;
  return (
    <div>
      <GalleryHeading heading={heading} />
      <EmptyBlockHint label={BLOCK_LABEL} />
    </div>
  );
}
