import { headingFontVar } from '@vsite/theme-engine';
import type { GalleryProps } from '../../generated/component-types';
import type { BlockShellProps } from '../primitives';
import { EditorOnlyShell } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';
import { EditableText } from '../shared/editable';

export type GalleryItem = NonNullable<GalleryProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Thư viện ảnh';

/** Khớp manifest `items[].image.preset` (invariant 7). */
export const IMAGE_PRESET = '800x800,cover';

/** Item có gì để xem (ảnh hoặc chú thích). Site bỏ item trống; editor vẽ ô giữ chỗ để chọn ảnh. */
export const galleryItemHasContent = (item: GalleryItem) => Boolean(item.image || item.caption?.trim());

export function GalleryHeading({ heading }: { heading: string | undefined }) {
  return heading ? (
    <h2 className="mb-4 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
      <EditableText path="heading" value={heading} />
    </h2>
  ) : null;
}

/**
 * Gallery không có item nào để vẽ (R1, WEBSITE-007 #2): site không render; editor (0 item) giữ tiêu đề đã gõ và hiện khung gợi ý
 * bên dưới (trong khung, #124) để khối có chiều cao, chọn và xoá được.
 */
export function GalleryEmpty({ heading, shell }: { heading: string | undefined; shell: BlockShellProps }) {
  return (
    <EditorOnlyShell shell={shell}>
      <GalleryHeading heading={heading} />
      <EmptyBlockHint label={BLOCK_LABEL} />
    </EditorOnlyShell>
  );
}
