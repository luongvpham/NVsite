import type { LogoStripProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockHeader, BlockShell, Carousel, cx, Media, SURFACE_FRAME, Text } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

type Item = NonNullable<LogoStripProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Dải logo';

const hasContent = (item: Item) => Boolean(item.image?.imageId || item.name?.trim());

/** LogoStrip01 (WEBSITE-013) — lưới logo 1–2 hàng trượt ngang. Spec: Docs/component-refs/trade-mark.md. */
export default function LogoStrip01({ heading, intro, items, rows, autoplay, ...props }: LogoStripProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const header = <BlockHeader heading={heading} intro={intro} />;
  const all = items ?? [];

  if (!all.some(hasContent)) {
    return (
      <EditorOnlyShell shell={shell}>
        {header}
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  const visible = ctx.editing ? all : all.filter(hasContent);
  return (
    <BlockShell {...shell}>
      {header}
      <Carousel label={heading?.trim() || BLOCK_LABEL} slide="tile" rows={rows === '2' ? 2 : 1} autoplay={autoplay}>
        {visible.map((item, i) => (
          <LogoCell key={i} item={item} position={i + 1} />
        ))}
      </Carousel>
    </BlockShell>
  );
}

/** Đường kẻ 1px bằng bóng: hai ô cạnh nhau đè lên cùng một nét, không thành nét đôi. */
const CELL =
  'flex h-28 items-center justify-center bg-vs-surface p-(--vs-stack-sm) [box-shadow:0_0_0_1px_var(--vs-color-border,#e5e7eb)] @3xl:h-32 @3xl:p-(--vs-stack-md)';

function LogoCell({ item, position }: { item: Item; position: number }) {
  const ctx = useRenderContext();
  const alt = item.name?.trim() || item.image?.alt?.trim() || '';
  const image = item.image?.imageId ? { ...item.image, alt } : undefined;
  const body =
    image || !alt ? (
      <div className="relative h-full w-full">
        {/* Preset PHẢI khớp `items[].image.preset` của manifest (invariant 7). */}
        <Media image={image} preset="320x96,inside" ratio="fill" fit="contain" />
      </div>
    ) : (
      <div className="line-clamp-3 text-center font-medium wrap-anywhere">
        <Text as="span" size="small">
          {alt}
        </Text>
      </div>
    );

  if (!item.link) {
    return (
      <div className={CELL} style={SURFACE_FRAME}>
        {body}
      </div>
    );
  }
  return (
    <a
      href={ctx.resolveUrl(item.link)}
      aria-label={alt ? undefined : `Liên kết ${String(position)}`}
      className={cx(
        CELL,
        'transition-opacity duration-[var(--vs-motion-duration,150ms)] hover:opacity-80 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current',
      )}
      style={SURFACE_FRAME}
    >
      {body}
    </a>
  );
}
