import type { ComponentType } from '../generated/component-types';
import type { ServiceBindingData } from './binding/types';
import { ctaBandFixtures } from './cta-band/cta-band.fixtures';
import { faqFixtures } from './faq/faq.fixtures';
import { featureGridFixtures } from './feature-grid/feature-grid.fixtures';
import { galleryFixtures } from './gallery/gallery.fixtures';
import { heroFixtures } from './hero/hero.fixtures';
import { imageTextFixtures } from './image-text/image-text.fixtures';
import { richTextFixtures } from './rich-text/rich-text.fixtures';
import { sectionFixtures } from './section/section.fixtures';
import { serviceGridFixtures } from './service-grid/service-grid.fixtures';
import {
  serviceHighlightFixtures,
  SERVICE_FIXTURE_ID,
} from './service-highlight/service-highlight.fixtures';
import { statsFixtures } from './stats/stats.fixtures';
import { stepsFixtures } from './steps/steps.fixtures';
import { testimonialsFixtures } from './testimonials/testimonials.fixtures';

/**
 * Dữ liệu mẫu của mọi component (#126): test (`theme-vars`, `shell-coverage`) và `apps/lab` cùng đọc một nguồn.
 * KHÔNG export từ `src/index.ts` (A14) — fixture không được lọt vào bundle `apps/web`; lab import theo đường dẫn file.
 *
 * Mỗi type một bộ, áp cho mọi variant của type; bắt buộc có ca `default`. Thêm component ⇒ thêm `<comp>.fixtures.ts` và
 * một dòng ở `FIXTURES` (TypeScript buộc đủ 13 type qua `Record<ComponentType, …>`).
 */
export type Fixtures<P> = { default: P } & Record<string, P>;

export const FIXTURES: Record<ComponentType, Fixtures<Record<string, unknown>>> = {
  CtaBand: ctaBandFixtures,
  Faq: faqFixtures,
  FeatureGrid: featureGridFixtures,
  Gallery: galleryFixtures,
  Hero: heroFixtures,
  ImageText: imageTextFixtures,
  RichText: richTextFixtures,
  Section: sectionFixtures,
  ServiceGrid: serviceGridFixtures,
  ServiceHighlight: serviceHighlightFixtures,
  Stats: statsFixtures,
  Steps: stepsFixtures,
  Testimonials: testimonialsFixtures,
};

/** Bộ fixture của một key `registryMap` (`Type/Variant`); type lạ ⇒ `undefined`. */
export function fixturesFor(registryKey: string): Fixtures<Record<string, unknown>> | undefined {
  const type = registryKey.split('/')[0] ?? '';
  return Object.hasOwn(FIXTURES, type) ? FIXTURES[type as ComponentType] : undefined;
}

/** Dữ liệu bind mẫu cho khối dịch vụ (`ctx.bindingData`) — khối dịch vụ rỗng thì site không render gì (#121). */
export const FIXTURE_BINDING_DATA: ServiceBindingData = {
  groups: [],
  services: [
    {
      id: SERVICE_FIXTURE_ID,
      groupId: null,
      name: 'Massage',
      slug: 'massage',
      shortDescription: null,
      description: null,
      priceFrom: 100000,
      priceTo: null,
      priceNote: null,
      durationMinutes: null,
      image: null,
      isFeatured: false,
      sortOrder: 0,
      createdAt: '2026-01-01T00:00:00Z',
      detailPage: null,
      status: 'Active',
    },
  ],
};
