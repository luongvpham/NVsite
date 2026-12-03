import type { TestimonialsProps } from '../../generated/component-types';
import { TestimonialsBlock } from './testimonials-block';

/** Testimonials01 — lưới thẻ; hợp với nhiều lời ngắn. */
export default function Testimonials01(props: TestimonialsProps) {
  return <TestimonialsBlock {...props} large={false} />;
}
