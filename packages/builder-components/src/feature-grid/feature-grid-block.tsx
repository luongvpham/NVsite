import { Fragment, type ReactNode } from 'react';
import type { FeatureGridProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockHeader, BlockShell, Card, Grid, Heading, RichText, type GridCols } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

export type FeatureGridItem = NonNullable<FeatureGridProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Lưới điểm nổi bật';

/**
 * `columns` là select chuỗi '2'|'3'|'4' (Registry) ⇒ số cột của `Grid`; giá trị lạ về mặc định 3. Số cột đổi theo bề
 * rộng KHỐI (container query, R5): khối hẹp luôn 1 cột, kể cả trong canvas editor hẹp hơn cửa sổ.
 */
const COLUMNS: Record<string, GridCols> = { '2': 2, '3': 3, '4': 4 };

export const hasTitle = (item: FeatureGridItem) => Boolean(item.title?.trim());

/**
 * Khung chung của FeatureGrid; 01/02 chỉ khác phần `media` đầu thẻ (icon hay ảnh, plan §7 R5 của WEBSITE-009),
 * 03 tự vẽ thẻ (`renderCard`, WEBSITE-014).
 * R2: site bỏ item thiếu `title`, còn 0 item ⇒ không render; editor vẫn hiện item với chữ gợi ý.
 */
export function FeatureGridBlock({
  heading,
  intro,
  items,
  columns,
  headerAlign,
  renderCard,
  ...props
}: FeatureGridProps & {
  headerAlign?: 'center';
  renderCard: (item: FeatureGridItem) => ReactNode;
}) {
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

  const cols = (columns !== undefined && Object.hasOwn(COLUMNS, columns) ? COLUMNS[columns] : undefined) ?? 3;

  return (
    <BlockShell {...shell}>
      <BlockHeader heading={heading} intro={intro} align={headerAlign} />
      {visible.length === 0 ? (
        <EmptyBlockHint label={BLOCK_LABEL} />
      ) : (
        <Grid cols={cols}>
          {visible.map((item, i) => (
            <Fragment key={i}>{renderCard(item)}</Fragment>
          ))}
        </Grid>
      )}
    </BlockShell>
  );
}

export function FeatureCard({ item, media }: { item: FeatureGridItem; media: ReactNode }) {
  return (
    <Card as="article">
      {media}
      <FeatureTitle item={item} />
      <FeatureDescription item={item} />
    </Card>
  );
}

/** Tiêu đề thẻ: có `link` thì thành liên kết; trống (chỉ editor vẽ) ⇒ chữ gợi ý. */
export function FeatureTitle({ item }: { item: FeatureGridItem }) {
  const ctx = useRenderContext();
  const href = item.link ? ctx.resolveUrl(item.link) : null;
  const title = hasTitle(item) ? item.title : null;

  return (
    <Heading level={3}>
      {title === null ? (
        <span className="font-normal text-vs-text-muted italic">Chưa có tiêu đề</span>
      ) : href ? (
        <a href={href} className="hover:underline">
          {title}
        </a>
      ) : (
        title
      )}
    </Heading>
  );
}

/** richText profile 'inline' (khớp manifest `items[].description.profile`) — primitive sanitize trước khi chèn. */
export function FeatureDescription({ item }: { item: FeatureGridItem }) {
  return <RichText html={item.description} profile="inline" size="small" tone="muted" />;
}
