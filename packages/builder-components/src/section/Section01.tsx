import type { PropsWithChildren } from 'react';
import type { SectionProps } from '../../generated/component-types';
import { BlockShell } from '../primitives';

/**
 * Section01 — một cột, giới hạn bề rộng (`maxWidth`, trống ⇒ `xl`). Container thật — test acceptsChildren (05 §6 quy tắc 5).
 * `children` render nguyên vẹn trong `BlockShell`: editor chèn `DropSlotZone` vào đó bằng `cloneElement`.
 */
export default function Section01({ background, paddingY, maxWidth, children }: PropsWithChildren<SectionProps>) {
  return (
    <BlockShell background={background} paddingY={paddingY} maxWidth={maxWidth}>
      {children}
    </BlockShell>
  );
}
