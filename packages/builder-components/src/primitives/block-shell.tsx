import { colorVar, frameColorVars, imageFrameColorVars } from '@vsite/theme-engine';
import type { CSSProperties, ReactNode } from 'react';
import { Container } from './container';
import { cx } from './cx';
import { ShellContext, useShellDepth } from './shell-context';
import {
  asBackground,
  asMaxWidth,
  asPaddingY,
  PADDING_Y,
  type MaxWidth,
  type PaddingY,
} from './shell-values';

export interface BlockShellProps {
  /** 3 prop khung của node (#124) — nhận `unknown` vì đến thẳng từ props của cây; giá trị lạ = trống (R3). */
  background?: unknown;
  paddingY?: unknown;
  maxWidth?: unknown;
  /** Bề rộng khi `maxWidth` trống: Hero/CtaBand `full`, còn lại `xl`. */
  defaultMaxWidth?: Extract<MaxWidth, 'xl' | 'full'>;
  /** Thẻ gốc. */
  as?: 'section' | 'div' | 'header' | 'footer';
  /** Lớp nền (ảnh) phủ toàn khối, nằm dưới nội dung. */
  media?: ReactNode;
  /** Lớp phủ trên ảnh, dưới chữ (`<Overlay/>`). */
  overlay?: ReactNode;
  /** `inverse` = chữ sáng trên nền tối/ảnh: khung đặt bộ màu `imageFrameColorVars` (chữ, mực accent trắng). */
  tone?: 'default' | 'inverse';
  /** `hero` = cao tối thiểu, nội dung căn giữa dọc. */
  minHeight?: 'none' | 'hero';
  /** Nội dung tràn hết bề ngang: không gutter, không giới hạn bề rộng (chỉ khi bề rộng là `full`). */
  bleed?: boolean;
  children?: ReactNode;
}

/**
 * Khung chung của mọi khối (#124), 3 lớp:
 * 1. nền — `background` hợp lệ ⇒ `background-color: colorVar(key)` inline (A5); trống/lạ ⇒ trong suốt. Có nền thì khung
 *    đặt luôn bộ màu cục bộ theo nền đó (#129, `frameColorVars`): chữ, chữ phụ, nút solid, chữ nút — đủ bộ, kể cả khi lồng
 *    trong khung nền khác (R4) — và `color` để chữ kế thừa đổi theo (trừ `tone="inverse"`: `text-white` giữ quyền).
 *    Trống ⇒ không đặt biến nào, kế thừa khung cha (R1). `tone="inverse"` (chữ trên ảnh/nền tối) ⇒ bộ màu khung trên ảnh
 *    (`imageFrameColorVars`) đè bộ theo nền: nút outline/underline của phong cách không lấy primary vẽ lên ảnh.
 * 2. media + overlay (tuỳ chọn) — `absolute inset-0 -z-10`, gốc có `isolate` nên không lọt ra sau trang.
 * 3. `Container` — gutter + bề rộng tối đa.
 *
 * Gốc khung có `@container/block`: layout bên trong dùng container query (`@xl:`…), không mốc viewport (#125, R5).
 * Lồng (depth ≥ 1, R2/A3): `paddingY` trống ⇒ `none`, `maxWidth` trống ⇒ `full`, gutter chỉ khi có nền/media; có nền mà
 * `paddingY` trống ⇒ `sm` để chữ không dính mép nền. `children` render nguyên vẹn (editor chèn `DropSlotZone` vào đó).
 */
export function BlockShell({
  background,
  paddingY,
  maxWidth,
  defaultMaxWidth = 'xl',
  as: Tag = 'section',
  media,
  overlay,
  tone = 'default',
  minHeight = 'none',
  bleed = false,
  children,
}: BlockShellProps) {
  const depth = useShellDepth();
  const nested = depth > 0;
  const bg = asBackground(background);
  const hasLayer = media != null || overlay != null;
  const filled = bg !== undefined || hasLayer;

  const pad: PaddingY = asPaddingY(paddingY) ?? (nested ? (filled ? 'sm' : 'none') : 'lg');
  const width: MaxWidth = asMaxWidth(maxWidth) ?? (nested ? 'full' : defaultMaxWidth);
  const gutter = nested ? filled : !(bleed && width === 'full');

  const style: CSSProperties = {};
  if (bg !== undefined) {
    style.backgroundColor = colorVar(bg);
    Object.assign(style, frameColorVars(bg));
    if (tone !== 'inverse') style.color = 'var(--vs-color-text)';
  }
  // Chữ sáng trên ảnh/nền tối: bộ màu của khung trên ảnh thắng bộ màu theo `background` (nền nằm dưới ảnh, chữ/nút nằm trên ảnh).
  if (tone === 'inverse') Object.assign(style, imageFrameColorVars());
  if (pad !== 'none' || !nested) style.paddingBlock = PADDING_Y[pad];

  return (
    <Tag
      data-vs-shell=""
      data-vs-depth={depth}
      className={cx(
        'relative isolate @container/block',
        tone === 'inverse' && 'text-white',
        minHeight === 'hero' && 'flex min-h-100 flex-col justify-center',
      )}
      style={style}
    >
      {hasLayer ? (
        <div data-vs-media="" aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          {media}
          {overlay}
        </div>
      ) : null}
      <ShellContext.Provider value={{ depth: depth + 1 }}>
        <Container width={width} gutter={gutter}>
          {children}
        </Container>
      </ShellContext.Provider>
    </Tag>
  );
}
