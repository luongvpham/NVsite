import type { FeatureGridProps } from '../../generated/component-types';
import { useInlineEdit } from '../shared/editable';
import { Icon, ICONS } from '../shared/icon';
import { FeatureCard, FeatureGridBlock } from './feature-grid-block';

/** FeatureGrid01 — thẻ có biểu tượng (màu primary của theme). Bỏ qua `image` của item (R5); icon lạ ⇒ bỏ icon (R4). */
export default function FeatureGrid01(props: FeatureGridProps) {
  const inline = useInlineEdit();
  return (
    <FeatureGridBlock
      {...props}
      renderCard={(item, index) => {
        const edit = `items.${String(index)}.icon`;
        // Sửa trên trang mà chưa có biểu tượng ⇒ ô viền đứt cùng cỡ để còn chỗ bấm (#136).
        const missing = inline && !(item.icon !== undefined && Object.hasOwn(ICONS, item.icon));
        return (
          <FeatureCard
            item={item}
            index={index}
            media={
              missing ? (
                <span data-vs-edit={edit} className="inline-block size-8 rounded-vs border border-dashed border-vs-border" />
              ) : (
                <Icon name={item.icon} size={32} className="text-vs-primary" edit={edit} />
              )
            }
          />
        );
      }}
    />
  );
}
