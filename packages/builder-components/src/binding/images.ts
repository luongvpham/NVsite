import type { MediaRef } from '../context';
import type { BindingImage, ServiceBindingData } from './types';

/** Preset ảnh của dịch vụ/nhóm — khớp `imagePresets` của manifest (hardcode riêng, xem CLAUDE.md #7). */
export const SERVICE_IMAGE_PRESET = '800x600,cover';

/** Phái sinh đúng preset; không có ⇒ coi như không có ảnh (#88, brief). */
export function serviceImageDerivative(image: BindingImage | null | undefined) {
  return image?.derivatives.find((d) => d.preset === SERVICE_IMAGE_PRESET) ?? null;
}

/** `id → { storageKey, preset }` của mọi ảnh trong dữ liệu bind, để gộp vào `mediaMap`. */
export function bindingMediaMap(data: ServiceBindingData): Record<string, MediaRef> {
  const map: Record<string, MediaRef> = {};
  const add = (image: BindingImage | null) => {
    const d = serviceImageDerivative(image);
    if (d) map[d.id] = { storageKey: d.storageKey, preset: d.preset };
  };
  data.services.forEach((s) => {
    add(s.image);
  });
  data.groups.forEach((g) => {
    add(g.image);
  });
  return map;
}
