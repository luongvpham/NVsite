import type { StepsProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** Steps01 — dọc, đánh số. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function Steps01({ heading, items }: StepsProps) {
  return <BlockStub variant="Steps01" heading={heading} count={items?.length} layout="stack" />;
}
