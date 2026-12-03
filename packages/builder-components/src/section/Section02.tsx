import type { PropsWithChildren } from 'react';
import type { SectionProps } from '../../generated/component-types';
import { BlockShell } from '../primitives';

/** Section02 — tràn viền, không giới hạn bề rộng (luôn `full`; `maxWidth` không thuộc `usesProps` của 02). */
export default function Section02({ background, paddingY, children }: PropsWithChildren<SectionProps>) {
  return (
    <BlockShell background={background} paddingY={paddingY} maxWidth="full">
      {children}
    </BlockShell>
  );
}
