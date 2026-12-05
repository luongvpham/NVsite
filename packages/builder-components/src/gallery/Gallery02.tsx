import { colorVar, radiusVar } from '@vsite/theme-engine';
import type { GalleryProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockShell } from '../primitives';
import { shellOf } from '../shared/block-frame';
import { GalleryEmpty, GalleryHeading, galleryItemHasContent } from './gallery-parts';

/** Gallery02 — băng cuộn ngang. */
export default function Gallery02({ heading, items, ...props }: GalleryProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const visible = (items ?? []).filter(galleryItemHasContent);
  if (visible.length === 0) return <GalleryEmpty heading={heading} shell={shell} />;

  return (
    <BlockShell {...shell}>
      <div>
        <GalleryHeading heading={heading} />
        <div className="flex gap-4 overflow-x-auto">
          {visible.map((item, i) => (
            <figure key={i} className="w-40 flex-none">
              {item.image ? (
                <img
                  src={ctx.resolveImage(item.image.imageId, '800x800,cover')}
                  alt={item.image.alt ?? item.caption ?? ''}
                  className="aspect-square w-full object-cover"
                  style={{ borderRadius: radiusVar }}
                />
              ) : null}
              {item.caption ? (
                <figcaption className="mt-1 text-sm" style={{ color: colorVar('textMuted') }}>
                  {item.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}
