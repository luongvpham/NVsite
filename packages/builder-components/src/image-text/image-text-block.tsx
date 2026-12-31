import type { ImageTextProps } from '../../generated/component-types';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell, ButtonGroup, Heading, Media, RichText, Stack } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EditableText } from '../shared/editable';
import { EmptyBlockHint } from '../shared/empty-block-hint';

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Ảnh và chữ';

/** Một preset cho cả hai variant (plan G3) — khớp manifest `image.preset` (CLAUDE.md package, invariant 7). */
const IMAGE_PRESET = '1200x1200,inside';

/**
 * Khung chung của ImageText01/02, dựng bằng primitives (WEBSITE-011 T5). `fill`: ảnh phủ kín nửa khối, cao theo cột chữ
 * (`Media ratio="stretch"`, ImageText02); không thì giữ tỉ lệ ảnh (`ratio="auto"`, ImageText01). Không có tiêu đề, nội dung
 * (sau sanitize) lẫn ảnh ⇒ khối rỗng (R1). Thiếu ảnh ⇒ chữ chiếm cả khối.
 * Chia đôi từ khối `@3xl` (48rem) — theo bề rộng KHỐI, không theo cửa sổ (R5); trên site mốc này trùng `md:` cũ.
 */
export function ImageTextBlock({ heading, body, image, cta, imagePosition, fill, ...props }: ImageTextProps & { fill: boolean }) {
  const shell = shellOf(props);
  const safeBody = body ? sanitizeRichText(body, 'basic').trim() : '';
  if (!heading && !safeBody && !image) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const hasImage = Boolean(image?.imageId);
  const mediaOrder = imagePosition === 'right' ? '@3xl:order-last' : '';

  return (
    <BlockShell {...shell}>
      <div
        data-grid=""
        className={`grid grid-cols-1 items-center gap-(--vs-stack-md) ${hasImage ? '@3xl:grid-cols-2' : ''}`.trim()}
      >
        {hasImage ? (
          // `stretch`: ô lưới tự kéo cao theo cột chữ, ảnh phủ kín ô.
          <div data-media className={`${fill ? 'grid self-stretch' : ''} ${mediaOrder}`.trim()}>
            <Media
              image={{ imageId: image?.imageId ?? '', alt: image?.alt ?? heading ?? '' }}
              preset={IMAGE_PRESET}
              ratio={fill ? 'stretch' : 'auto'}
              edit="image"
            />
          </div>
        ) : null}
        <Stack gap="md">
          <Stack gap="sm">
            {heading ? <Heading level={2}>
                <EditableText path="heading" value={heading} />
              </Heading> : null}
            {/* richText profile 'basic' (khớp manifest `body.profile`) — primitive sanitize + bọc PROSE trước khi chèn. */}
            <RichText html={body} profile="basic" edit="body" />
          </Stack>
          <ButtonGroup buttons={[cta]} edit={['cta']} />
        </Stack>
      </div>
    </BlockShell>
  );
}
