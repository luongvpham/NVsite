import { colorVar, frameColorVars, imageFrameColorVars } from '@vsite/theme-engine';
import type { CSSProperties } from 'react';
import type { CtaBandProps } from '../../generated/component-types';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell, ButtonGroup, cx, Heading, Media, RichText, Stack } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EditableText } from '../shared/editable';
import { EmptyBlockHint } from '../shared/empty-block-hint';

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Dải kêu gọi hành động';

/** Khớp manifest `image.preset` (CLAUDE.md package, invariant 7 — codegen không buộc khớp). */
const IMAGE_PRESET = '1600x600,cover';

/**
 * Dải nền màu `primary` là một khung màu (#129) như nền của `BlockShell`/`Card`: đặt lại bộ màu chữ/nút theo `on-primary`
 * ⇒ chữ đạt AA, nút chính = màu chữ, chữ nút = màu primary (R3). Theme thường: `on-primary` = `background` ⇒ y như trước (R1).
 */
const PRIMARY_BAND: CSSProperties = {
  backgroundColor: colorVar('primary'),
  ...frameColorVars('primary'),
  color: 'var(--vs-color-text)',
};

/**
 * Dải ảnh (CtaBand02) là khung trên ảnh: chữ trắng, mực accent trắng (nút outline/underline của phong cách vẽ thẳng lên ảnh),
 * nút solid giữ primary — không phong cách thì y như trước (R1).
 */
const IMAGE_BAND = imageFrameColorVars() as CSSProperties;

/**
 * Dải: đệm cũ (`px-6 py-12`) = token khung `--vs-stack-md` (×2 dọc) nhân hệ số recipe `density`; bo góc theo recipe `card`
 * (dải là một tấm nền như thẻ). Không phong cách ⇒ đúng giá trị cũ (R1).
 */
const BAND = cx(
  'relative overflow-hidden text-center',
  'px-[calc(var(--vs-stack-md)*var(--vs-density,1))] py-[calc(var(--vs-stack-md)*2*var(--vs-density,1))]',
  'rounded-[var(--vs-card-radius,var(--vs-radius,0.5rem))]',
);

/**
 * Khung chung của CtaBand01/02, dựng bằng primitives (WEBSITE-011 T5). Có `image` (chỉ CtaBand02 truyền) ⇒ ảnh nền phủ lớp
 * tối, chữ trắng; không có ⇒ dải nền màu primary của theme (CtaBand01, và CtaBand02 thiếu ảnh lùi về đúng giao diện này).
 * Nút không có `label` bị ẩn (cả `cta` và `cta2`), nút hiện đầu tiên là nút chính; không có tiêu đề, mô tả (sau sanitize)
 * lẫn nút nào ⇒ khối rỗng (R1).
 */
export function CtaBandBlock({ heading, text, cta, cta2, image, ...props }: CtaBandProps) {
  const shell = { ...shellOf(props), defaultMaxWidth: 'full' as const };
  const safeText = text ? sanitizeRichText(text, 'inline').trim() : '';
  if (!heading && !safeText && !cta?.label && !cta2?.label) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const onImage = Boolean(image?.imageId);

  // Dải màu/ảnh là thẻ BÊN TRONG khung: nền `primary` của variant khác prop `background` của khung (trống = trong suốt,
  // Q1), nên giữ đệm trong của dải để chữ không dính mép màu.
  return (
    <BlockShell {...shell}>
      <div data-vs-band="" className={cx(BAND, onImage && 'text-white')} style={onImage ? IMAGE_BAND : PRIMARY_BAND}>
        {onImage ? (
          <>
            <Media image={image} preset={IMAGE_PRESET} ratio="fill" edit="image" />
            <div className="absolute inset-0 bg-black" style={{ opacity: 0.45 }} />
          </>
        ) : null}
        <div className="relative mx-auto max-w-2xl">
          <Stack gap="md" align="center">
            <Stack gap="sm" align="center">
              {heading ? <Heading level={2}>
                  <EditableText path="heading" value={heading} />
                </Heading> : null}
              {/* richText profile 'inline' (khớp manifest `text.profile`) — primitive sanitize trước khi chèn. */}
              <RichText html={text} profile="inline" edit="text" />
            </Stack>
            <ButtonGroup buttons={[cta, cta2]} align="center" edit={['cta', 'cta2']} />
          </Stack>
        </div>
      </div>
    </BlockShell>
  );
}
