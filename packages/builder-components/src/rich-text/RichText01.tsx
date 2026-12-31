import type { RichTextProps } from '../../generated/component-types';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell, PROSE } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';
import { useEditAttrs } from '../shared/editable';

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Đoạn văn bản';

/**
 * HTML đã sanitize mà không còn chữ nào (vd. `<p><br></p>` khi xoá hết trong editor). Profile `basic` không có thẻ
 * tự hiển thị (ảnh, `hr`…) nên "không có chữ" = "không có gì để xem". Chỉ dùng regex — isomorphic, không cần DOM.
 */
function hasVisibleText(safeHtml: string): boolean {
  return (
    safeHtml
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ')
      .trim() !== ''
  );
}

/**
 * RichText01 — sanitize LẠI ở render time dù BE đã sanitize lúc ghi (defense in depth, #67).
 * Test invariant #6 (§6.1): allowedInPageKinds có 'System', content editableInSystemPage:true.
 * Rỗng (R1): site không render, editor hiện khung gợi ý để khối chọn/xoá được (WEBSITE-007 #2).
 */
export default function RichText01({ content, align, ...props }: RichTextProps) {
  const shell = shellOf(props);
  const editAttrs = useEditAttrs();
  const safeHtml = content ? sanitizeRichText(content, 'basic') : '';
  if (!hasVisibleText(safeHtml)) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  return (
    <BlockShell {...shell}>
      {/* HTML đã sanitize theo whitelist profile 'basic' (sanitizeRichText) trước khi tới đây. */}
      <div {...PROSE} {...editAttrs('content')} className={`${align === 'justify' ? 'text-justify' : 'text-left'} ${PROSE.className}`} dangerouslySetInnerHTML={{ __html: safeHtml }} />
    </BlockShell>
  );
}
