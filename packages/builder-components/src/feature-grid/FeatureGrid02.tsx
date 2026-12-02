import type { FeatureGridProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** FeatureGrid02 — thẻ có ảnh. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function FeatureGrid02({ heading, items }: FeatureGridProps) {
  return <BlockStub variant="FeatureGrid02" heading={heading} count={items?.length} layout="grid" />;
}
