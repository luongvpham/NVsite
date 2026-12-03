import { radiusVar } from '@vsite/theme-engine';
import type { FeatureGridProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { FeatureGridBlock, type FeatureGridItem } from './feature-grid-block';

/** Khớp manifest `items[].image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
const IMAGE_PRESET = '800x600,cover';

/** FeatureGrid02 — thẻ có ảnh. Bỏ qua `icon` của item (R5); item không ảnh ⇒ thẻ chỉ có chữ. */
export default function FeatureGrid02(props: FeatureGridProps) {
  return <FeatureGridBlock {...props} media={(item) => <CardImage item={item} />} />;
}

function CardImage({ item }: { item: FeatureGridItem }) {
  const ctx = useRenderContext();
  if (!item.image) return null;
  return (
    <img
      src={ctx.resolveImage(item.image.imageId, IMAGE_PRESET)}
      alt={item.image.alt ?? item.title ?? ''}
      className="mb-3 aspect-[4/3] w-full object-cover"
      style={{ borderRadius: radiusVar }}
      loading="lazy"
    />
  );
}
