import type { LogoStripProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockHeader, BlockShell, Carousel, cx, Media, SURFACE_FRAME, Text } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

type Item = NonNullable<LogoStripProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Dải logo, banner';

/** PHẢI khớp `items[].image.preset` của manifest (invariant 7). */
const PRESET = '1200x1200,inside';

const hasContent = (item: Item) => Boolean(item.image?.imageId || item.name?.trim());

/** LogoStrip01 (WEBSITE-013) — dải logo nhỏ hoặc banner lớn, 1–2 hàng, trượt ngang. Spec: Docs/component-refs/trade-mark.md. */
export default function LogoStrip01({ heading, intro, items, imageSize, rows, autoplay, ...props }: LogoStripProps) {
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

  const large = imageSize === 'large';
  const visible = ctx.editing ? all : all.filter(hasContent);
  return (
    <BlockShell {...shell}>
      {header}
      <Carousel
        label={heading?.trim() || BLOCK_LABEL}
        slide={large ? 'half' : 'tile'}
        rows={rows === '2' ? 2 : 1}
        autoplay={autoplay}
      >
        {visible.map((item, i) => (
          <Cell key={i} item={item} position={i + 1} large={large} />
        ))}
      </Carousel>
    </BlockShell>
  );
}

/** Logo: đường kẻ 1px bằng bóng, hai ô cạnh nhau đè lên cùng một nét, không thành nét đôi. */
const LOGO_CELL =
  'flex h-28 items-center justify-center bg-vs-surface p-(--vs-stack-sm) [box-shadow:0_0_0_1px_var(--vs-color-border,#e5e7eb)] @3xl:h-32 @3xl:p-(--vs-stack-md)';

function Cell({ item, position, large }: { item: Item; position: number; large: boolean }) {
  const ctx = useRenderContext();
  const alt = item.name?.trim() || item.image?.alt?.trim() || '';
  const image = item.image?.imageId ? { ...item.image, alt } : undefined;
  const cell = large ? 'block' : LOGO_CELL;
  const body = large ? <BannerBody image={image} name={alt} /> : <LogoBody image={image} name={alt} />;

  if (!item.link) {
    return (
      <div className={cell} style={SURFACE_FRAME}>
        {body}
      </div>
    );
  }
  return (
    <a
      href={ctx.resolveUrl(item.link)}
      aria-label={alt ? undefined : `Liên kết ${String(position)}`}
      className={cx(
        cell,
        'transition-opacity duration-[var(--vs-motion-duration,150ms)] hover:opacity-80 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current',
      )}
      style={SURFACE_FRAME}
    >
      {body}
    </a>
  );
}

interface BodyProps {
  image: Item['image'];
  name: string;
}

/** Không ảnh, không tên chỉ xảy ra trong editor ⇒ `Media` vẽ ô giữ chỗ. */
function LogoBody({ image, name }: BodyProps) {
  if (!image && name) return <CellName>{name}</CellName>;
  return (
    <div className="relative h-full w-full">
      <Media image={image} preset={PRESET} ratio="fill" fit="contain" />
    </div>
  );
}

function BannerBody({ image, name }: BodyProps) {
  if (!image && name) {
    return (
      <div className="flex aspect-3/1 items-center justify-center rounded-vs bg-vs-surface p-(--vs-stack-md)">
        <CellName>{name}</CellName>
      </div>
    );
  }
  return <Media image={image} preset={PRESET} ratio="3/1" />;
}

function CellName({ children }: { children: string }) {
  return (
    <div className="line-clamp-3 text-center font-medium wrap-anywhere">
      <Text as="span" size="small">
        {children}
      </Text>
    </div>
  );
}
