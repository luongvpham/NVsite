import type { ImageTextProps } from '../../generated/component-types';
import { ImageTextBlock } from './image-text-block';

/** ImageText01 — ảnh trong khung, giữ nguyên tỉ lệ ảnh. */
export default function ImageText01(props: ImageTextProps) {
  return <ImageTextBlock {...props} fill={false} />;
}
