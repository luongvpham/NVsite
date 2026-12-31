import type { FeatureGridProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { Card, cx, hasVisibleText, Media } from '../primitives';
import { useInlineEdit, useItemAttrs } from '../shared/editable';
import { sanitizeRichText } from '../sanitize-html';
import { FeatureDescription, FeatureGridBlock, FeatureTitle, hasTitle } from './feature-grid-block';

/** Khớp manifest `items[].image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
const IMAGE_PRESET = '800x600,cover';

/**
 * FeatureGrid03 (WEBSITE-014) — thẻ có ảnh tròn nhô một nửa khỏi mép trên, tiêu đề giữa, đường kẻ, mô tả. Bỏ qua `icon`;
 * item không ảnh ⇒ thẻ chỉ có chữ (đang sửa trên trang thì có ô giữ chỗ, như FeatureGrid02). Ảnh tròn rộng 8rem: ô thẻ chừa nửa (`pt-16`), ảnh
 * kéo lên thêm đúng đệm trên của `Card` (`p-md`). Có một thẻ có ảnh thì mọi ô cùng chừa để mép thẻ thẳng hàng.
 */
export default function FeatureGrid03(props: FeatureGridProps) {
  const ctx = useRenderContext();
  const inline = useInlineEdit();
  const itemAttrs = useItemAttrs();
  const anyImage = inline || (props.items ?? []).some((item) => (ctx.editing || hasTitle(item)) && item.image?.imageId);

  return (
    <FeatureGridBlock
      {...props}
      headerAlign="center"
      renderCard={(item, index) => (
        // `grid` một ô: thẻ cao bằng ô lưới, các thẻ cùng hàng bằng nhau.
        <div {...itemAttrs(index)} className={cx('grid grid-cols-1', anyImage && 'pt-16')}>
          <Card as="article" elevate>
            {inline || item.image?.imageId ? (
              <div className="-mt-[calc(4rem+1.25rem*var(--vs-density,1))] w-32 self-center">
                <Media
                  image={item.image && { ...item.image, alt: item.image.alt ?? item.title ?? '' }}
                  preset={IMAGE_PRESET}
                  ratio="circle"
                  edit={`items.${String(index)}.image`}
                />
              </div>
            ) : null}
            <div className="text-center">
              <FeatureTitle item={item} index={index} />
            </div>
            {hasVisibleText(sanitizeRichText(item.description ?? '', 'inline')) ? (
              <>
                <div aria-hidden="true" data-vs-card-rule="" className="border-t border-vs-border" />
                <FeatureDescription item={item} index={index} />
              </>
            ) : null}
          </Card>
        </div>
      )}
    />
  );
}
