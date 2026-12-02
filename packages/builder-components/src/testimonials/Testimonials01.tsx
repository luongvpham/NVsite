import type { TestimonialsProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** Testimonials01 — lưới thẻ. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function Testimonials01({ heading, items }: TestimonialsProps) {
  return <BlockStub variant="Testimonials01" heading={heading} count={items?.length} layout="grid" />;
}
