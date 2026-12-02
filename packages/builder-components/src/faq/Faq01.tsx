import type { FaqProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** Faq01 — accordion bằng <details>. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function Faq01({ heading, items }: FaqProps) {
  return <BlockStub variant="Faq01" heading={heading} count={items?.length} layout="stack" />;
}
