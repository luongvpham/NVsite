import type { CtaBandProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** CtaBand01 — nền màu theme. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function CtaBand01({ heading }: CtaBandProps) {
  return <BlockStub variant="CtaBand01" heading={heading} count={2} layout="band" />;
}
