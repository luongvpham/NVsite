import type { TestimonialsProps } from '../../generated/component-types';
import { BlockStub } from '../block-stub';

/** Testimonials02 — trích dẫn lớn. STUB (WEBSITE-009 R3); render thật ở S1. */
export default function Testimonials02({ heading, items }: TestimonialsProps) {
  return <BlockStub variant="Testimonials02" heading={heading} count={items?.length} layout="stack" />;
}
