import type { StepsProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** Steps02 — hàng ngang. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function Steps02({ heading, items }: StepsProps) {
  return <BlockStub variant="Steps02" heading={heading} count={items?.length} layout="row" />;
}
