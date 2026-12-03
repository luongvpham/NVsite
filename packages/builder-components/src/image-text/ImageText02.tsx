import type { ImageTextProps } from '../../generated/component-types';
import { ImageTextBlock } from './image-text-block';

/** ImageText02 — ảnh phủ kín nửa khối (`object-cover`, mép có thể bị cắt). */
export default function ImageText02(props: ImageTextProps) {
  return <ImageTextBlock {...props} fill />;
}
