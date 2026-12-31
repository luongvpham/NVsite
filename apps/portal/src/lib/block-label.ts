import { componentManifests } from '@vsite/builder-components';

interface BlockLabel {
  /** Nhãn khối trong manifest, vd. "Banner đầu trang". Type lạ ⇒ chính `type`. */
  block: string;
  /** Nhãn kiểu hiển thị, vd. "Ảnh nền toàn khối". Variant lạ ⇒ chính `variant`. */
  variant: string;
}

/** Tên người dùng thấy của một khối — cùng nguồn với thư viện khối và thông báo lỗi. */
export function blockLabel(type: string, variant = ''): BlockLabel {
  const manifest = componentManifests.find((m) => m.type === type);
  return {
    block: manifest?.label ?? type,
    variant: manifest?.variants.find((v) => v.key === variant)?.label ?? variant,
  };
}

/**
 * Mô tả trong manifest viết cho cả AI nên gọi kiểu khác bằng mã ("khi đó chọn RichText01") ⇒ đổi sang tên người dùng thấy:
 * cùng khối thì tên kiểu, khối khác thì tên khối.
 */
export function friendlyDescription(type: string, description: string): string {
  let text = description;
  for (const manifest of componentManifests) {
    for (const variant of manifest.variants) {
      text = text.replaceAll(variant.key, `“${manifest.type === type ? variant.label : manifest.label}”`);
    }
  }
  return text;
}
