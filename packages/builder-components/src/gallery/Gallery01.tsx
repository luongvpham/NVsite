import { colorVar, radiusVar } from '@vsite/theme-engine';
import type { GalleryProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockShell } from '../primitives';
import { shellOf } from '../shared/block-frame';
import { EditableText, useEditAttrs } from '../shared/editable';
import { GalleryEmpty, GalleryHeading, galleryItemHasContent } from './gallery-parts';

const GRID_COLS_CLASS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

/** Gallery01 — lưới N cột. */
export default function Gallery01({ heading, items, columns, ...props }: GalleryProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const editAttrs = useEditAttrs();
  const visible = (items ?? [])
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => galleryItemHasContent(item));
  if (visible.length === 0) return <GalleryEmpty heading={heading} shell={shell} />;

  return (
    <BlockShell {...shell}>
      <div>
        <GalleryHeading heading={heading} />
        <div className={`grid gap-4 ${GRID_COLS_CLASS[columns ?? 3]}`}>
          {visible.map(({ item, index }, i) => (
            <figure key={i}>
              {item.image ? (
                <img
                  {...editAttrs(`items.${String(index)}.image`)}
                  src={ctx.resolveImage(item.image.imageId, '800x800,cover')}
                  alt={item.image.alt ?? item.caption ?? ''}
                  className="aspect-square w-full object-cover"
                  style={{ borderRadius: radiusVar }}
                />
              ) : null}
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
