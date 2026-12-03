import type { StepsProps } from '../../generated/component-types';
import { StepsBlock } from './steps-block';

/** Steps01 — dọc, đánh số; hợp với bước có mô tả dài. */
export default function Steps01(props: StepsProps) {
  return <StepsBlock {...props} row={false} />;
}
