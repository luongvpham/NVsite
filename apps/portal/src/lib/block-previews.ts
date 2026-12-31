/** Ảnh xem trước tĩnh của từng kiểu khối (#137), chụp bằng `pnpm lab:previews`. Khoá = `variant.preview` trong manifest. */
const ROOT = '../../../../packages/builder-components/previews/';
const urls = import.meta.glob<string>('../../../../packages/builder-components/previews/**/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
});

export function blockPreviewUrl(preview: string): string | undefined {
  return urls[`${ROOT}${preview}`];
}
