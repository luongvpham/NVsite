import { colorVar, headingFontVar, radiusVar } from '@vsite/theme-engine';
import type { FaqProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell, PROSE } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';
import { EditableText, useEditAttrs, useInlineEdit, useItemAttrs } from '../shared/editable';

type FaqItem = NonNullable<FaqProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Hỏi đáp';

const hasQuestion = (item: FaqItem) => Boolean(item.question?.trim());

/**
 * Faq01 — accordion bằng `<details>/<summary>`: trình duyệt tự mở đóng, không state React hay handler (#23), nên HTML SSR
 * dùng được ngay cả khi chưa hydrate. R2: site bỏ item thiếu `question`, còn 0 item ⇒ không render; editor vẫn hiện item
 * với chữ gợi ý.
 */
export default function Faq01({ heading, intro, items, ...props }: FaqProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const editAttrs = useEditAttrs();
  const visible = (items ?? [])
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => ctx.editing || hasQuestion(item));
  // Site: 0 item ⇒ không render (R2). Editor: giữ tiêu đề/giới thiệu đã gõ, khung gợi ý thay chỗ danh sách (S1, như FeatureGrid).
  if (visible.length === 0 && !ctx.editing) return null;
  if (visible.length === 0 && !heading && !intro) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const safeIntro = intro ? sanitizeRichText(intro, 'inline') : '';

  return (
    <BlockShell {...shell}>
      <div style={{ color: colorVar('text') }}>
        {heading ? (
          <h2 className="mb-2 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
            <EditableText path="heading" value={heading} />
          </h2>
        ) : null}
        {safeIntro ? (
          // HTML đã sanitize theo profile 'inline' (khớp manifest `intro.profile`).
          <p {...editAttrs('intro')} className="mb-6" style={{ color: colorVar('textMuted') }} dangerouslySetInnerHTML={{ __html: safeIntro }} />
        ) : null}
        {visible.length === 0 ? (
          <EmptyBlockHint label={BLOCK_LABEL} />
        ) : (
          <div className="flex flex-col gap-3">
            {visible.map(({ item, index }, i) => (
              <FaqEntry key={i} item={item} index={index} />
            ))}
          </div>
        )}
      </div>
    </BlockShell>
  );
}

function FaqEntry({ item, index }: { item: FaqItem; index: number }) {
  const editAttrs = useEditAttrs();
  const itemAttrs = useItemAttrs();
  const inline = useInlineEdit();
  const path = `items.${String(index)}`;
  const safeAnswer = item.answer ? sanitizeRichText(item.answer, 'basic').trim() : '';

  return (
    // Sửa trên trang (#136): luôn mở để thấy và bấm được câu trả lời; tắt ⇒ `undefined`, HTML không đổi.
    <details {...itemAttrs(index)} open={inline || undefined} className="border px-4 py-3" style={{ borderColor: colorVar('border'), borderRadius: radiusVar }}>
      <summary className="cursor-pointer font-semibold" style={{ fontFamily: headingFontVar }}>
        {hasQuestion(item) ? (
          <EditableText path={`${path}.question`} value={item.question} />
        ) : (
          <span className="italic" style={{ color: colorVar('textMuted') }}>
            {inline ? (
              <EditableText path={`${path}.question`} value={item.question} placeholder="Chưa có câu hỏi" />
            ) : (
              'Chưa có câu hỏi'
            )}
          </span>
        )}
      </summary>
      {safeAnswer ? (
        // HTML đã sanitize theo profile 'basic' (khớp manifest `items[].answer.profile`).
        <div data-answer {...PROSE} {...editAttrs(`${path}.answer`)} className={`mt-3 ${PROSE.className}`} dangerouslySetInnerHTML={{ __html: safeAnswer }} />
      ) : null}
    </details>
  );
}
