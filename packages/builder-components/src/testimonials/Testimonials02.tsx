import type { TestimonialsProps } from '../../generated/component-types';
import { TestimonialsBlock } from './testimonials-block';

/** Testimonials02 — trích dẫn lớn xếp dọc; hợp với ít lời nhưng dài. */
export default function Testimonials02(props: TestimonialsProps) {
  return <TestimonialsBlock {...props} large />;
}
