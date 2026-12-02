import type { FeatureGridProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** FeatureGrid01 — thẻ có biểu tượng. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function FeatureGrid01({ heading, items }: FeatureGridProps) {
  return <BlockStub variant="FeatureGrid01" heading={heading} count={items?.length} layout="grid" />;
}
