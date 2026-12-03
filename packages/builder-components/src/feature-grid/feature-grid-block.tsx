import { colorVar, headingFontVar, radiusVar, shadowVar } from '@vsite/theme-engine';
import type { ReactNode } from 'react';
import type { FeatureGridProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

export type FeatureGridItem = NonNullable<FeatureGridProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Lưới điểm nổi bật';

/** `columns` là select chuỗi '2'|'3'|'4' (Registry) ⇒ đổi sang số; giá trị lạ về mặc định 3. Màn hẹp luôn 1 cột. */
const GRID_COLS_CLASS: Record<number, string> = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
};

const hasTitle = (item: FeatureGridItem) => Boolean(item.title?.trim());

/**
 * Khung chung của FeatureGrid01/02; variant chỉ khác phần `media` đầu thẻ (icon hay ảnh, plan §7 R5).
 * R2: site bỏ item thiếu `title`, còn 0 item ⇒ không render; editor vẫn hiện item với chữ gợi ý.
 */
export function FeatureGridBlock({
  heading,
  intro,
  items,
  columns,
  media,
  ...props
}: FeatureGridProps & { media: (item: FeatureGridItem) => ReactNode }) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const visible = (items ?? []).filter((item) => ctx.editing || hasTitle(item));
  // Site: 0 item ⇒ không render (R2). Editor: giữ tiêu đề/giới thiệu đã gõ, khung gợi ý thay chỗ lưới.
  if (visible.length === 0 && !ctx.editing) return null;
  if (visible.length === 0 && !heading && !intro) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const safeIntro = intro ? sanitizeRichText(intro, 'inline') : '';
  const cols = GRID_COLS_CLASS[Number(columns)] ?? GRID_COLS_CLASS[3];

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
          <div data-grid className={`grid gap-4 ${cols}`}>
            {visible.map((item, i) => (
              <FeatureCard key={i} item={item} media={media(item)} />
            ))}
          </div>
        )}
      </div>
    </BlockShell>
  );
}

function FeatureCard({ item, media }: { item: FeatureGridItem; media: ReactNode }) {
  const ctx = useRenderContext();
  const href = item.link ? ctx.resolveUrl(item.link) : null;
  const safeDescription = item.description ? sanitizeRichText(item.description, 'inline') : '';
  const title = hasTitle(item) ? item.title : null;

  return (
    <article
      className="border p-4"
      style={{
        borderColor: colorVar('border'),
        backgroundColor: colorVar('surface'),
        borderRadius: radiusVar,
        boxShadow: shadowVar,
      }}
    >
      {media}
      <h3 className="text-lg font-semibold" style={{ fontFamily: headingFontVar }}>
        {title === null ? (
          <span className="italic" style={{ color: colorVar('textMuted') }}>
            Chưa có tiêu đề
          </span>
        ) : href ? (
          <a href={href} className="hover:underline">
            {title}
          </a>
        ) : (
          title
        )}
      </h3>
      {safeDescription ? (
        // HTML đã sanitize theo profile 'inline' (khớp manifest `items[].description.profile`).
        <p className="mt-2 text-sm" dangerouslySetInnerHTML={{ __html: safeDescription }} />
      ) : null}
    </article>
  );
}
