import type { StepsProps } from '../../generated/component-types';
import { StepsBlock } from './steps-block';

/** Steps02 — hàng ngang ở màn rộng (màn hẹp xếp dọc); hợp với 3–5 bước ngắn. */
export default function Steps02(props: StepsProps) {
  return <StepsBlock {...props} row />;
}
