import type { StatsProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** Stats01 — hàng chỉ số. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function Stats01({ heading, items }: StatsProps) {
  return <BlockStub variant="Stats01" heading={heading} count={items?.length} layout="row" />;
}
