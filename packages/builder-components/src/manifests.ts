import type { ComponentManifest } from '../meta/manifest-schema';
import ctaBand from '../registry/cta-band.manifest';
import faq from '../registry/faq.manifest';
import featureGrid from '../registry/feature-grid.manifest';
import gallery from '../registry/gallery.manifest';
import hero from '../registry/hero.manifest';
import imageText from '../registry/image-text.manifest';
import logoStrip from '../registry/logo-strip.manifest';
import richText from '../registry/rich-text.manifest';
import section from '../registry/section.manifest';
import serviceGrid from '../registry/service-grid.manifest';
import serviceHighlight from '../registry/service-highlight.manifest';
import stats from '../registry/stats.manifest';
import steps from '../registry/steps.manifest';
import testimonials from '../registry/testimonials.manifest';

/**
 * Manifest của mọi component — nguồn nhãn tiếng Việt (type + variant) cho palette editor. Chỉ ĐỌC, không sửa
 * manifest (sửa = đổi contract Registry, cần người duyệt).
 *
 * Danh sách này viết tay vì `registry/` không sinh ra artifact chứa nhãn. Thêm component mới mà quên thêm vào đây thì
 * `tests/manifests.test.ts` fail (so với `generated/tree-rules.json`).
 */
export const componentManifests: readonly ComponentManifest[] = [
  ctaBand,
  faq,
  featureGrid,
  gallery,
  hero,
  imageText,
  logoStrip,
  richText,
  section,
  serviceGrid,
  serviceHighlight,
  stats,
  steps,
  testimonials,
];
