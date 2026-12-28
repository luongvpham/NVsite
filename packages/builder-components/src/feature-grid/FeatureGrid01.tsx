import type { FeatureGridProps } from '../../generated/component-types';
import { Icon } from '../shared/icon';
import { FeatureCard, FeatureGridBlock } from './feature-grid-block';

/** FeatureGrid01 — thẻ có biểu tượng (màu primary của theme). Bỏ qua `image` của item (R5); icon lạ ⇒ bỏ icon (R4). */
export default function FeatureGrid01(props: FeatureGridProps) {
  return (
    <FeatureGridBlock
      {...props}
      renderCard={(item) => (
        <FeatureCard item={item} media={<Icon name={item.icon} size={32} className="text-vs-primary" />} />
      )}
    />
  );
}
