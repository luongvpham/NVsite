import type { ImageTextProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** ImageText02 — ảnh tràn nửa khối. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function ImageText02({ heading }: ImageTextProps) {
  return <BlockStub variant="ImageText02" heading={heading} count={2} layout="split" />;
}
