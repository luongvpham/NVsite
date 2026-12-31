import { colorVar, radiusVar } from '@vsite/theme-engine';
import type { GalleryProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockShell, Media } from '../primitives';
import { shellOf } from '../shared/block-frame';
import { EditableText, useEditAttrs, useItemAttrs } from '../shared/editable';
import { GalleryEmpty, GalleryHeading, IMAGE_PRESET, galleryItemHasContent } from './gallery-parts';

const GRID_COLS_CLASS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

/** Gallery01 — lưới N cột. */
export default function Gallery01({ heading, items, columns, ...props }: GalleryProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const editAttrs = useEditAttrs();
  const itemAttrs = useItemAttrs();
  const visible = (items ?? [])
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => ctx.editing || galleryItemHasContent(item));
  if (visible.length === 0) return <GalleryEmpty heading={heading} shell={shell} />;

  return (
    <BlockShell {...shell}>
      <div>
        <GalleryHeading heading={heading} />
        <div className={`grid gap-4 ${GRID_COLS_CLASS[columns ?? 3]}`}>
          {visible.map(({ item, index }, i) => (
            <figure key={i} {...itemAttrs(index)}>
              {item.image ? (
                <img
                  {...editAttrs(`items.${String(index)}.image`)}
                  src={ctx.resolveImage(item.image.imageId, IMAGE_PRESET)}
                  alt={item.image.alt ?? item.caption ?? ''}
                  className="aspect-square w-full object-cover"
                  style={{ borderRadius: radiusVar }}
                />
              ) : (
                // Chỉ editor vẽ: ô trống để bấm vào chọn ảnh.
                <Media preset={IMAGE_PRESET} ratio="1/1" edit={`items.${String(index)}.image`} />
              )}
              {item.caption ? (
                <figcaption className="mt-1 text-sm" style={{ color: colorVar('textMuted') }}>
                  <EditableText path={`items.${String(index)}.caption`} value={item.caption} />
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}
