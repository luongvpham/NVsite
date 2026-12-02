import type { ImageTextProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** ImageText01 — ảnh trong khung. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function ImageText01({ heading }: ImageTextProps) {
  return <BlockStub variant="ImageText01" heading={heading} count={2} layout="split" />;
}
