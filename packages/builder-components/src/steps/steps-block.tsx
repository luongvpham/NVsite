import { colorVar, headingFontVar } from '@vsite/theme-engine';
import type { StepsProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

type StepItem = NonNullable<StepsProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Các bước';

const hasTitle = (item: StepItem) => Boolean(item.title?.trim());

/**
 * Khung chung của Steps01/02; variant chỉ khác hướng xếp (`row`: hàng ngang từ màn rộng, màn hẹp vẫn xếp dọc).
 * Số thứ tự do component đánh theo các bước đang hiện (manifest: không phải prop).
 * R2: site bỏ item thiếu `title`, còn 0 item ⇒ không render; editor vẫn hiện item với chữ gợi ý.
 */
export function StepsBlock({ heading, intro, items, row, ...props }: StepsProps & { row: boolean }) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const visible = (items ?? []).filter((item) => ctx.editing || hasTitle(item));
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
            {heading}
          </h2>
        ) : null}
        {safeIntro ? (
          // HTML đã sanitize theo profile 'inline' (khớp manifest `intro.profile`).
          <p className="mb-6" style={{ color: colorVar('textMuted') }} dangerouslySetInnerHTML={{ __html: safeIntro }} />
        ) : null}
        {visible.length === 0 ? (
          <EmptyBlockHint label={BLOCK_LABEL} />
        ) : (
          <ol className={`flex flex-col gap-6 ${row ? 'md:flex-row' : ''}`.trim()}>
            {visible.map((item, i) => (
              <StepCard key={i} item={item} number={i + 1} row={row} />
            ))}
          </ol>
        )}
      </div>
    </BlockShell>
  );
}

function StepCard({ item, number, row }: { item: StepItem; number: number; row: boolean }) {
  const safeDescription = item.description ? sanitizeRichText(item.description, 'inline') : '';

  return (
    <li className={row ? 'flex flex-1 flex-col gap-3' : 'flex gap-4'}>
      {/* Không aria-hidden: danh sách đã bỏ marker, công nghệ hỗ trợ đọc thứ tự bước từ số này. */}
      <span
        data-step-number
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold"
        style={{ backgroundColor: colorVar('primary'), color: colorVar('background'), fontFamily: headingFontVar }}
      >
        {number}
      </span>
      <div>
        <h3 className="text-lg font-semibold" style={{ fontFamily: headingFontVar }}>
          {hasTitle(item) ? (
            item.title
          ) : (
            <span className="italic" style={{ color: colorVar('textMuted') }}>
              Chưa có tiêu đề
            </span>
          )}
        </h3>
        {safeDescription ? (
          // HTML đã sanitize theo profile 'inline' (khớp manifest `items[].description.profile`).
          <p className="mt-1 text-sm" style={{ color: colorVar('textMuted') }} dangerouslySetInnerHTML={{ __html: safeDescription }} />
        ) : null}
      </div>
    </li>
  );
}
