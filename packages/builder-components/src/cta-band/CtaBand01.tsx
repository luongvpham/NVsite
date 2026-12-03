import type { CtaBandProps } from '../../generated/component-types';
import { CtaBandBlock } from './cta-band-block';

/** CtaBand01 — nền màu primary của theme. Bỏ qua `image` (không thuộc `usesProps` của 01). */
export default function CtaBand01({ image: _image, ...props }: CtaBandProps) {
  return <CtaBandBlock {...props} />;
}
