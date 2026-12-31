import type { ComponentType } from '../generated/component-types';
import type { BindingImage, BindingService, ServiceBindingData } from './binding/types';
import { ctaBandFixtures } from './cta-band/cta-band.fixtures';
import { faqFixtures } from './faq/faq.fixtures';
import { featureGridFixtures } from './feature-grid/feature-grid.fixtures';
import { galleryFixtures } from './gallery/gallery.fixtures';
import { heroFixtures } from './hero/hero.fixtures';
import { imageTextFixtures } from './image-text/image-text.fixtures';
import { logoStripFixtures } from './logo-strip/logo-strip.fixtures';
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
 * một dòng ở `FIXTURES` (TypeScript buộc đủ 14 type qua `Record<ComponentType, …>`).
 */
export type Fixtures<P> = { default: P } & Record<string, P>;

export const FIXTURES: Record<ComponentType, Fixtures<Record<string, unknown>>> = {
  CtaBand: ctaBandFixtures,
  Faq: faqFixtures,
  FeatureGrid: featureGridFixtures,
  Gallery: galleryFixtures,
  Hero: heroFixtures,
  ImageText: imageTextFixtures,
  LogoStrip: logoStripFixtures,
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

/** Ảnh bind mẫu: một phái sinh đúng preset dịch vụ (`800x600,cover`); `slot` = ảnh `spa/{slot}` của lab, là id phái sinh (#88). */
const bindImage = (id: string, slot: string, alt: string): BindingImage => ({
  assetId: `asset-${id}`,
  altText: alt,
  derivatives: [{ id: `spa/${slot}`, preset: '800x600,cover', storageKey: `lab/${id}.webp`, width: 800, height: 600 }],
});

const service = (
  id: string,
  name: string,
  over: Partial<BindingService> = {},
): BindingService => ({
  id,
  groupId: 1,
  name,
  slug: name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\W+/g, '-'),
  shortDescription: null,
  description: null,
  priceFrom: null,
  priceTo: null,
  priceNote: null,
  durationMinutes: null,
  image: null,
  isFeatured: false,
  sortOrder: 0,
  createdAt: '2026-01-01T00:00:00Z',
  detailPage: null,
  status: 'Active',
  ...over,
});

/**
 * Dữ liệu bind mẫu cho khối dịch vụ (`ctx.bindingData`) — khối dịch vụ rỗng thì site không render gì (#121). Đủ biến thể
 * hiển thị: có/không ảnh, giá một mức/khoảng/ghi chú, thời lượng, nhóm; một dịch vụ `Draft` (site ẩn, editor hiện "Nháp").
 */
export const FIXTURE_BINDING_DATA: ServiceBindingData = {
  groups: [
    { id: 1, name: 'Massage', slug: 'massage', description: 'Thư giãn toàn thân', image: bindImage('g1', 'feature-04', 'Massage'), sortOrder: 0 },
    { id: 2, name: 'Chăm sóc da', slug: 'cham-soc-da', description: 'Làm sạch, cấp ẩm, trẻ hoá', image: bindImage('g2', 'gallery-05', 'Chăm sóc da'), sortOrder: 1 },
    { id: 3, name: 'Gội đầu dưỡng sinh', slug: 'goi-dau', description: null, image: null, sortOrder: 2 },
  ],
  services: [
    service(SERVICE_FIXTURE_ID, 'Massage thảo mộc toàn thân', {
      shortDescription: 'Tinh dầu sả chanh và gừng, giảm mỏi vai gáy.',
      description: '<p>Liệu trình kết hợp ấn huyệt và tinh dầu tự chưng cất.</p>',
      priceFrom: 450000,
      durationMinutes: 90,
      image: bindImage('s1', 'item-02', 'Massage thảo mộc'),
      isFeatured: true,
    }),
    service('a1b2c3d4-0000-4000-8000-000000000002', 'Massage đá nóng', {
      shortDescription: 'Đá bazan ấm giúp giãn cơ sâu.',
      priceFrom: 550000,
      priceTo: 750000,
      durationMinutes: 120,
      image: bindImage('s2', 'feature-04', 'Massage đá nóng'),
      sortOrder: 1,
    }),
    service('a1b2c3d4-0000-4000-8000-000000000003', 'Chăm sóc da cơ bản', {
      groupId: 2,
      shortDescription: 'Làm sạch sâu, tẩy tế bào chết, đắp mặt nạ.',
      priceFrom: 350000,
      durationMinutes: 60,
      image: bindImage('s3', 'item-01', 'Chăm sóc da'),
      sortOrder: 2,
    }),
    service('a1b2c3d4-0000-4000-8000-000000000004', 'Trị mụn chuyên sâu', {
      groupId: 2,
      shortDescription: 'Lấy nhân mụn chuẩn y khoa, điện di dưỡng chất.',
      priceFrom: 400000,
      priceNote: 'tuỳ tình trạng da',
      durationMinutes: 75,
      image: bindImage('s4', 'item-05', 'Trị mụn'),
      sortOrder: 3,
    }),
    service('a1b2c3d4-0000-4000-8000-000000000005', 'Gội đầu dưỡng sinh', {
      groupId: 3,
      shortDescription: 'Bồ kết, hương nhu, massage đầu cổ vai gáy.',
      priceFrom: 150000,
      durationMinutes: 45,
      image: bindImage('s5', 'item-03', 'Gội đầu dưỡng sinh'),
      sortOrder: 4,
    }),
    service('a1b2c3d4-0000-4000-8000-000000000006', 'Xông hơi thảo mộc', {
      groupId: 1,
      priceNote: 'Liên hệ',
      durationMinutes: 30,
      sortOrder: 5,
    }),
    service('a1b2c3d4-0000-4000-8000-000000000007', 'Liệu trình mới (nháp)', {
      priceFrom: 990000,
      status: 'Draft',
      sortOrder: 6,
    }),
  ],
};
