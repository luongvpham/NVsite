import { colorVar } from '@vsite/theme-engine';
import type { FeatureGridProps } from '../../generated/component-types';
import { Icon } from '../shared/icon';
import { FeatureGridBlock } from './feature-grid-block';

/** FeatureGrid01 — thẻ có biểu tượng. Bỏ qua `image` của item (R5); icon lạ ⇒ bỏ icon (R4). */
export default function FeatureGrid01(props: FeatureGridProps) {
  return (
    <FeatureGridBlock
      {...props}
      media={(item) => (
        <Icon name={item.icon} size={32} className="mb-3" style={{ color: colorVar('primary') }} />
      )}
    />
  );
}
