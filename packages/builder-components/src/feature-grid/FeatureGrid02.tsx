import type { FeatureGridProps } from '../../generated/component-types';
import { Media } from '../primitives';
import { useInlineEdit } from '../shared/editable';
import { FeatureCard, FeatureGridBlock } from './feature-grid-block';

/** Khớp manifest `items[].image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
const IMAGE_PRESET = '800x600,cover';

/**
 * FeatureGrid02 — thẻ có ảnh 4:3. Bỏ qua `icon` của item (R5); item không ảnh ⇒ thẻ chỉ có chữ, trừ khi đang sửa
 * trên trang (#136): vẽ ô giữ chỗ để bấm vào chọn ảnh. `alt` thiếu ⇒ tiêu đề thẻ.
 */
export default function FeatureGrid02(props: FeatureGridProps) {
  const inline = useInlineEdit();
  return (
    <FeatureGridBlock
      {...props}
      renderCard={(item, index) => (
        <FeatureCard
          item={item}
          index={index}
          media={
            inline || item.image?.imageId ? (
              <Media
                image={item.image && { ...item.image, alt: item.image.alt ?? item.title ?? '' }}
                preset={IMAGE_PRESET}
                ratio="4/3"
                edit={`items.${String(index)}.image`}
              />
            ) : null
          }
        />
      )}
    />
  );
}
