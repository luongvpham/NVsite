import type { CtaBandProps } from '../../generated/component-types';
import { CtaBandBlock } from './cta-band-block';

/** CtaBand02 — ảnh nền, chữ đè lên ảnh; chưa có ảnh thì lùi về nền màu như CtaBand01. */
export default function CtaBand02(props: CtaBandProps) {
  return <CtaBandBlock {...props} />;
}
